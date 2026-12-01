package repository

import (
	"context"
	"fmt"

	"github.com/azuhalz/my-portfolio/go-backend/internal/model"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

type CertificationRepository struct {
	db *pgxpool.Pool
}

func NewCertificationRepository(db *pgxpool.Pool) *CertificationRepository {
	return &CertificationRepository{db: db}
}

const certificationColumns = `
	id, name, issuer, issued_date, expiry_date,
	credential_url, sort_order, created_at, updated_at
`

func scanCertification(row interface{ Scan(dest ...any) error }) (model.Certification, error) {
	var certification model.Certification
	var expiryDate pgtype.Date

	err := row.Scan(
		&certification.ID,
		&certification.Name,
		&certification.Issuer,
		&certification.IssuedDate,
		&expiryDate,
		&certification.CredentialURL,
		&certification.SortOrder,
		&certification.CreatedAt,
		&certification.UpdatedAt,
	)

	if err != nil {
		return model.Certification{}, err
	}

	if expiryDate.Valid {
		certification.ExpiryDate = &expiryDate.Time
	}

	return certification, nil
}

func (r *CertificationRepository) GetAll(ctx context.Context) ([]model.Certification, error) {
	query := `SELECT ` + certificationColumns + `
		FROM certifications
		ORDER BY sort_order ASC, id ASC`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get certifications: %w", err)
	}
	defer rows.Close()

	certifications := make([]model.Certification, 0)

	for rows.Next() {
		certification, err := scanCertification(rows)
		if err != nil {
			return nil, fmt.Errorf("failed to scan certification: %w", err)
		}

		certifications = append(certifications, certification)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("failed to iterate certifications: %w", err)
	}

	return certifications, nil
}

func (r *CertificationRepository) GetByID(ctx context.Context, id int16) (model.Certification, error) {
	query := `SELECT ` + certificationColumns + `
		FROM certifications
		WHERE id = $1`

	certification, err := scanCertification(r.db.QueryRow(ctx, query, id))
	if err != nil {
		if err == pgx.ErrNoRows {
			return model.Certification{}, pgx.ErrNoRows
		}

		return model.Certification{}, fmt.Errorf("failed to get certification: %w", err)
	}

	return certification, nil
}

func (r *CertificationRepository) Create(
	ctx context.Context,
	request model.CreateCertificationRequest,
) (model.Certification, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return model.Certification{}, fmt.Errorf(
			"failed to begin certification creation: %w", err,
		)
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `
		LOCK TABLE certifications IN SHARE ROW EXCLUSIVE MODE
	`); err != nil {
		return model.Certification{}, fmt.Errorf(
			"failed to lock certifications table: %w", err,
		)
	}

	if _, err := tx.Exec(ctx, `
		UPDATE certifications
		SET
			sort_order = sort_order + 1,
			updated_at = NOW()
	`); err != nil {
		return model.Certification{}, fmt.Errorf(
			"failed to shift certification order: %w", err,
		)
	}

	query := `
		INSERT INTO certifications (
			name,
			issuer,
			issued_date,
			expiry_date,
			credential_url,
			sort_order,
			created_at,
			updated_at
		)
		VALUES (
			$1, $2, $3, $4, $5,
			0, NOW(), NOW()
		)
		RETURNING ` + certificationColumns

	certification, err := scanCertification(
		tx.QueryRow(
			ctx,
			query,
			request.Name,
			request.Issuer,
			request.IssuedDate,
			request.ExpiryDate,
			request.CredentialURL,
		),
	)

	if err != nil {
		return model.Certification{}, fmt.Errorf(
			"failed to create certification: %w", err,
		)
	}

	if err := tx.Commit(ctx); err != nil {
		return model.Certification{}, fmt.Errorf(
			"failed to commit certification creation: %w", err,
		)
	}

	return certification, nil
}

func (r *CertificationRepository) Update(ctx context.Context, id int16, request model.UpdateCertificationRequest) (model.Certification, error) {
	query := `UPDATE certifications SET
		name = $1,
		issuer = $2,
		issued_date = $3,
		expiry_date = $4,
		credential_url = $5,
		sort_order = $6,
		updated_at = NOW()
		WHERE id = $7
		RETURNING ` + certificationColumns

	certification, err := scanCertification(r.db.QueryRow(ctx, query,
		request.Name,
		request.Issuer,
		request.IssuedDate,
		request.ExpiryDate,
		request.CredentialURL,
		request.SortOrder,
		id,
	))

	if err != nil {
		if err == pgx.ErrNoRows {
			return model.Certification{}, pgx.ErrNoRows
		}

		return model.Certification{}, fmt.Errorf("failed to update certification: %w", err)
	}

	return certification, nil
}

func (r *CertificationRepository) Delete(ctx context.Context, id int16) error {
	result, err := r.db.Exec(ctx,
		`DELETE FROM certifications WHERE id = $1`,
		id,
	)

	if err != nil {
		return fmt.Errorf("failed to delete certification: %w", err)
	}

	if result.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}

	return nil
}

func (r *CertificationRepository) Reorder(
	ctx context.Context,
	ids []int16,
) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return fmt.Errorf("failed to begin reorder transaction: %w", err)
	}

	defer tx.Rollback(ctx)

	query := `
        UPDATE certifications AS c
        SET
            sort_order = ordered.position - 1,
            updated_at = NOW()
        FROM unnest($1::smallint[]) WITH ORDINALITY
            AS ordered(id, position)
        WHERE c.id = ordered.id
    `

	commandTag, err := tx.Exec(ctx, query, ids)
	if err != nil {
		return fmt.Errorf("failed to reorder certifications: %w", err)
	}

	if commandTag.RowsAffected() != int64(len(ids)) {
		return fmt.Errorf("certification count does not match submitted order")
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("failed to commit certification order: %w", err)
	}

	return nil
}
