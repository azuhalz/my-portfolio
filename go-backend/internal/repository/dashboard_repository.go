package repository

import (
	"context"
	"fmt"

	"github.com/azuhalz/my-portfolio/go-backend/internal/model"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

type DashboardRepository struct {
	db *pgxpool.Pool
}

func NewDashboardRepository(db *pgxpool.Pool) *DashboardRepository {
	return &DashboardRepository{db: db}
}

func (r *DashboardRepository) getTrend(
	ctx context.Context,
	table string,
	dateColumn string,
) (model.DashboardTrend, error) {
	trend := model.DashboardTrend{
		Daily: make([]model.DashboardDailyMetric, 0, 30),
	}

	query := fmt.Sprintf(`
		WITH days AS (
			SELECT generate_series(
				CURRENT_DATE - INTERVAL '29 days',
				CURRENT_DATE,
				INTERVAL '1 day'
			)::date AS day
		),
		daily_counts AS (
			SELECT
				%s::date AS day,
				COUNT(*) AS total
			FROM %s
			WHERE %s >= CURRENT_DATE - INTERVAL '59 days'
			  AND %s < CURRENT_DATE + INTERVAL '1 day'
			GROUP BY %s::date
		)
		SELECT
			days.day::text,
			COALESCE(daily_counts.total, 0)
		FROM days
		LEFT JOIN daily_counts ON daily_counts.day = days.day
		ORDER BY days.day ASC
	`, dateColumn, table, dateColumn, dateColumn, dateColumn)

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return trend, fmt.Errorf("failed to get dashboard trend: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var daily model.DashboardDailyMetric

		if err := rows.Scan(&daily.Date, &daily.Count); err != nil {
			return trend, fmt.Errorf("failed to scan dashboard trend: %w", err)
		}

		trend.Daily = append(trend.Daily, daily)

		// Current 30-day period.
		if len(trend.Daily) > 0 {
			trend.CurrentPeriod += daily.Count
		}
	}

	if err := rows.Err(); err != nil {
		return trend, fmt.Errorf("failed to iterate dashboard trend: %w", err)
	}

	previousQuery := fmt.Sprintf(`
		SELECT COUNT(*)
		FROM %s
		WHERE %s >= CURRENT_DATE - INTERVAL '59 days'
		  AND %s < CURRENT_DATE - INTERVAL '29 days'
	`, table, dateColumn, dateColumn)

	if err := r.db.QueryRow(ctx, previousQuery).Scan(&trend.PreviousPeriod); err != nil {
		return trend, fmt.Errorf("failed to get previous dashboard period: %w", err)
	}

	if trend.PreviousPeriod > 0 {
		change := (float64(trend.CurrentPeriod-trend.PreviousPeriod) /
			float64(trend.PreviousPeriod)) * 100

		trend.ChangePercent = &change
	}

	return trend, nil
}

func (r *DashboardRepository) GetStats(
	ctx context.Context,
) (*model.DashboardStats, error) {
	stats := &model.DashboardStats{
		RecentMessages: []model.Message{},
	}

	query := `
		SELECT
			(SELECT COUNT(*) FROM projects),
			(SELECT COUNT(*) FROM portfolio_views),
			(SELECT COUNT(*) FROM messages),
			(
				SELECT MAX(updated_at)
				FROM (
					SELECT updated_at FROM hero
					UNION ALL
					SELECT updated_at FROM about
					UNION ALL
					SELECT updated_at FROM contact
					UNION ALL
					SELECT updated_at FROM projects
					UNION ALL
					SELECT updated_at FROM experiences
					UNION ALL
					SELECT updated_at FROM educations
					UNION ALL
					SELECT updated_at FROM certifications
				) AS content_updates
			)
	`

	var lastUpdated pgtype.Timestamptz

	err := r.db.QueryRow(ctx, query).Scan(
		&stats.TotalProjects,
		&stats.TotalViews,
		&stats.TotalMessages,
		&lastUpdated,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to get dashboard stats: %w", err)
	}

	if lastUpdated.Valid {
		stats.LastUpdated = &lastUpdated.Time
	}

	stats.ProjectsTrend, err = r.getTrend(ctx, "projects", "created_at")
	if err != nil {
		return nil, err
	}

	stats.ViewsTrend, err = r.getTrend(ctx, "portfolio_views", "viewed_at")
	if err != nil {
		return nil, err
	}

	stats.MessagesTrend, err = r.getTrend(ctx, "messages", "received_at")
	if err != nil {
		return nil, err
	}

	messageQuery := `
		SELECT
			id,
			name,
			email,
			message,
			received_at,
			is_read
		FROM messages
		ORDER BY received_at DESC
		LIMIT 4
	`

	rows, err := r.db.Query(ctx, messageQuery)
	if err != nil {
		return nil, fmt.Errorf("failed to get recent messages: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var message model.Message

		err := rows.Scan(
			&message.ID,
			&message.Name,
			&message.Email,
			&message.Message,
			&message.ReceivedAt,
			&message.IsRead,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan recent message: %w", err)
		}

		stats.RecentMessages = append(stats.RecentMessages, message)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("failed to iterate recent messages: %w", err)
	}

	return stats, nil
}
