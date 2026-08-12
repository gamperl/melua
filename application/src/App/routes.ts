/**
 * The six route placeholders. Paths stay locale-independent English; labels come from the
 * locale resource, keyed by `key`, so adding a language never touches this table.
 */

/**
 * Stands in for a real recipe id in navigation until PLAN-0009 links actual recipes.
 * Its placeholder renders an empty state, never fabricated recipe content.
 */
export const PLACEHOLDER_RECIPE_ID = 'example';

export interface RouteDefinition {
  key: string;
  /** React Router pattern. */
  path: string;
  /** Concrete href the navigation links to. */
  navPath: string;
}

export const ROUTES: readonly RouteDefinition[] = [
  { key: 'login', path: '/login', navPath: '/login' },
  { key: 'myRecipes', path: '/', navPath: '/' },
  { key: 'discover', path: '/discover', navPath: '/discover' },
  { key: 'recipe', path: '/recipes/:recipeId', navPath: `/recipes/${PLACEHOLDER_RECIPE_ID}` },
  { key: 'newRecipe', path: '/recipes/new', navPath: '/recipes/new' },
  { key: 'cook', path: '/recipes/:recipeId/cook', navPath: `/recipes/${PLACEHOLDER_RECIPE_ID}/cook` },
];
