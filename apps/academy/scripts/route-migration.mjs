// Temporary activation policy shared by entry links and the implemented manifest.
// Only sections with real course-scoped pages and legacy stubs may be active.
export function isMigratedRoute(route){
 return ['transform-lab','roadmap','versions','learning'].includes(route.id)||route.id.startsWith('catalog-')||Boolean(route.source?.endsWith('.mdx'));
}
