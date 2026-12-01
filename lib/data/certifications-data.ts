export type Certification = {
  id?: number;
  name: string;
  issuer: string;
  issuedDate: string;
  expiryDate?: string;
  credentialUrl: string;
};

export type CertificationFormData = Omit<Certification, "id">;

export const emptyCertification: CertificationFormData = {
  name: "",
  issuer: "",
  issuedDate: "",
  expiryDate: "",
  credentialUrl: "",
};
