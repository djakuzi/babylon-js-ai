export interface Deployment {
  readonly name: string;
  readonly owner: string;
  readonly repository: string;
  readonly repositoryFullName: string;
  readonly legacyRepositoryFullName: string;
  readonly repositoryUrl: string;
  readonly origin: string;
  readonly basePath: string;
  readonly legacyBasePath: string;
  readonly previewBasePath: string;
  readonly documentationBasePath: string;
  readonly previewDocumentationBasePath: string;
  readonly publicUrl: string;
  readonly previewUrl: string;
}
export const deployment: Deployment;
