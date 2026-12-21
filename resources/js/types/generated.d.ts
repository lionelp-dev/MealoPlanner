export type DemoAccountResource = {
  id: number;
  user_id: number | null;
  user_name: string | null;
  user_email: string | null;
  token: string;
  expires_at: string;
  is_expired: boolean;
  created_at: string;
};
export type DemoInviteResource = {
  id: number;
  token: string;
  label: string | null;
  max_uses: number;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
  is_usable: boolean;
  url: string;
  demo_accounts: Array<DemoAccountResource>;
};
export type DemoInviteStoreRequestData = {
  label: string | null;
  max_uses: number;
  expires_at: string | null;
  is_active: boolean;
};
export type DemoInviteUpdateRequestData = {
  label: string | null;
  max_uses: number;
  expires_at: string | null;
  is_active: boolean;
};
export type IngredientCategoryEnum =
  | 'fruits'
  | 'legumes-herbes-fraiches'
  | 'viandes'
  | 'charcuterie'
  | 'poissons-fruits-de-mer'
  | 'oeufs'
  | 'produits-laitiers'
  | 'alternatives-vegetales'
  | 'pains-produits-boulangerie'
  | 'pates-riz-cereales'
  | 'legumineuses'
  | 'farines-aides-patisserie'
  | 'noix-graines-fruits-secs'
  | 'conserves-bocaux'
  | 'huiles-vinaigres'
  | 'sauces-condiments'
  | 'herbes-sechees-epices'
  | 'epicerie-salee'
  | 'epicerie-sucree'
  | 'produits-surgeles'
  | 'boissons'
  | 'produits-prepares'
  | 'autres';
export type IngredientCategoryResourceData = {
  id: number;
  name: string;
  slug: string;
};
export type IngredientRequestData = {
  name: string;
  quantity: number;
  unit: string;
  category_id: number;
  id?: string;
};
export type IngredientResourceData = {
  id: string;
  name: string;
  category_id: number;
};
export type MealTimeConfigData = {
  name: string;
  distribution: Array<any>;
};
export type MealTimeData = {
  value: MealTimeEnum;
};
export type MealTimeEnum = 'breakfast' | 'lunch' | 'diner' | 'snack';
export type MealTimeRequestData = {
  id: number;
  slug: string;
};
export type MealTimeResourceData = {
  id: number;
  slug: string;
  name: string;
};
export type PlannedMealCopyRequestData = {
  planned_meals: Array<number>;
  planned_date: string;
};
export type PlannedMealDestroyRequestData = {
  planned_meals: Array<number>;
};
export type PlannedMealGeneratePlanRequestData = {
  startDate: string;
  endDate: string;
  serving_size: number;
  meal_times: Array<any>;
  variant: number | null;
  maxSimilarity: number;
};
export type PlannedMealIndexRequestData = {
  week?: string;
};
export type PlannedMealInstancePermissionsData = {
  update_serving_size: boolean;
};
export type PlannedMealPermissionsData = {
  create_workspace: boolean;
  create_planned_meal: boolean;
  update_planned_meal: boolean;
  delete_planned_meal: boolean;
  copy_planned_meal: boolean;
  generate_meal_plan: boolean;
};
export type PlannedMealRecipeResourceData = {
  id: string;
  name: string;
  image_url: string | null;
};
export type PlannedMealRequestData = {
  recipe_id: string;
  meal_time_id: number;
  planned_date: string;
  serving_size: number;
};
export type PlannedMealResourceData = {
  id: number;
  planned_date: string;
  meal_time_id: number;
  meal_time_name?: string;
  serving_size: number;
  recipe: RecipeResourceData | null;
  can: PlannedMealInstancePermissionsData;
};
export type PlannedMealStoreRequestData = {
  planned_meals: Array<PlannedMealRequestData>;
};
export type PlannedMealUpdateRequestData = {
  meal_time_id: number;
  planned_date: string;
  serving_size?: number;
};
export type RecipeAIGeneratedStoreRequestData = {
  image_data_url: string | null;
  name: string;
  description: string;
  serving_size: number;
  preparation_time: number;
  cooking_time: number;
  meal_times: Array<MealTimeRequestData>;
  ingredients: Array<IngredientRequestData>;
  steps: Array<StepRequestData>;
  tags: Array<TagRequestData>;
  image: File | null;
};
export type RecipeAIPromptResourceData = {
  id: string;
  name: string;
  serving_size: number;
  meal_times: Array<MealTimeResourceData>;
  tags: Array<TagResourceData>;
};
export type RecipeDestroyRequestData = {
  ids: Array<string>;
};
export type RecipeDietEnum = 'vegetarian' | 'vegan';
export type RecipeFiltersRequestData = {
  tags?: Array<number> | null;
  meal_times?: Array<number> | null;
  preparation_time?: string;
  cooking_time?: string;
};
export type RecipeImageAIGenerationRequestData = {
  name: string;
  ingredients?: Array<IngredientRequestData> | null;
};
export type RecipeIngredientResourceData = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category_id: number;
};
export type RecipePrefillRequestData = {
  prompt: string;
};
export type RecipeResourceData = {
  id: string;
  user_id: number;
  name: string;
  description: string;
  serving_size: number;
  preparation_time: number;
  cooking_time: number;
  meal_times: Array<MealTimeResourceData>;
  ingredients: Array<RecipeIngredientResourceData> | undefined;
  steps: Array<StepResourceData>;
  tags: Array<TagResourceData>;
  image_url: string | null;
  created_at: string | null;
  updated_at: string | null;
};
export type RecipeRestrictionEnum = 'gluten_free' | 'dairy_free';
export type RecipeSearchRequestData = {
  search?: string;
  ingredients_search?: string;
  tags_search?: string;
};
export type RecipeStoreRequestData = {
  name: string;
  description: string;
  serving_size: number;
  preparation_time: number;
  cooking_time: number;
  meal_times: Array<MealTimeRequestData>;
  ingredients: Array<IngredientRequestData>;
  steps: Array<StepRequestData>;
  tags: Array<TagRequestData>;
  image: File | null;
};
export type RecipeUpdateRequestData = {
  id: string;
  name: string;
  description: string;
  serving_size: number;
  preparation_time: number;
  cooking_time: number;
  meal_times: Array<MealTimeRequestData>;
  ingredients: Array<IngredientRequestData>;
  steps: Array<StepRequestData>;
  tags: Array<TagRequestData>;
  image: File | null;
  remove_image: boolean;
};
export type ShoppingListIndexRequestData = {
  week?: string;
};
export type ShoppingListPermissionsData = {
  create_workspace: boolean;
  update_shopping_list: boolean;
};
export type ShoppingListPlannedMealIngredientRequestData = {
  shopping_list_id: number;
  planned_meal_id: number;
  ingredient_id: string;
  is_checked: boolean;
};
export type ShoppingListResourceData = {
  id: number;
  user_id: number;
  workspace_id: number;
  week_start: string;
  by_ingredients: {
    checked: PlannedMealIngredient[];
    unchecked: PlannedMealIngredient[];
  };
  by_recipes: Array<{
    recipe_id: number;
    recipe_name: string;
    ingredients: {
      checked: PlannedMealRecipeIngredient[];
      unchecked: PlannedMealRecipeIngredient[];
    };
  }>;
  created_at: string | null;
  updated_at: string | null;
};
export type ShoppingListToggleIngredientRequestData = {
  is_checked: boolean;
};
export type ShoppingListUpdateRequestData = {
  shopping_list_planned_meal_ingredients: Array<ShoppingListPlannedMealIngredientRequestData>;
};
export type StepRequestData = {
  order: number;
  description: string;
};
export type StepResourceData = {
  id: string;
  order: number;
  description: string;
};
export type TagRequestData = {
  name: string;
};
export type TagResourceData = {
  id: string;
  name: string;
};
export type Unit =
  | 'ml'
  | 'cl'
  | 'dl'
  | 'l'
  | 'tsp'
  | 'tbsp'
  | 'fl oz'
  | 'cup'
  | 'pint'
  | 'quart'
  | 'gallon'
  | 'mg'
  | 'g'
  | 'kg'
  | 'oz'
  | 'lb'
  | 'piece'
  | 'pinch'
  | 'dash'
  | 'handful'
  | 'slice'
  | 'clove'
  | 'bunch'
  | 'package'
  | 'can'
  | 'jar'
  | 'bottle'
  | 'box'
  | 'bag'
  | 'to taste'
  | 'as needed';
export type UnitData = {
  value: Unit;
};
export type UserResource = {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  is_demo: boolean;
  demo_expires_at: string | null;
  recipes_count: number;
  workspaces_count: number;
  created_at: string;
};
export type WorkspaceInvitationAcceptRequestData = {
  token: string;
};
export type WorkspaceInvitationDeclineRequestData = {
  token: string;
};
export type WorkspaceInvitationDeleteRequestData = {
  invitation: number;
};
export type WorkspaceInvitationPermissionsData = {
  accept: boolean;
  decline: boolean;
};
export type WorkspaceInvitationStoreRequestData = {
  workspace_id: number;
  email: string;
  role: 'editor' | 'viewer';
};
export type WorkspaceMemberDeleteRequestData = {
  user_id: number;
};
export type WorkspaceMemberPermissionsData = {
  manage: boolean;
};
export type WorkspaceMemberResourceData = {
  id: number;
  name: string;
  email: string;
  role: string | null;
  joined_at: string;
  can: WorkspaceMemberPermissionsData;
};
export type WorkspaceMemberRoleUpdateRequestData = {
  user_id: number;
  role: 'editor' | 'viewer';
};
export type WorkspacePagePermissionsData = {
  create_workspace: boolean;
};
export type WorkspacePermissionsData = {
  update: boolean;
  delete: boolean;
  invite: boolean;
  manage_members: boolean;
  leave: boolean;
};
export type WorkspaceReceivedInvitationResourceData = {
  id: number;
  workspace_id: number;
  workspace_name: string | null;
  workspace_users_count: number | null;
  email: string;
  role: string;
  token: string;
  expires_at: string;
  invited_by: { name: string };
  can: WorkspaceInvitationPermissionsData;
};
export type WorkspaceResourceData = {
  id: number;
  owner_id: number;
  name: string;
  is_default: boolean;
  is_personal: boolean;
  users_count: number;
  created_at: string;
  updated_at: string;
  members: Array<WorkspaceMemberResourceData>;
  pending_invitations: Array<WorkspaceSentInvitationResourceData>;
  can: WorkspacePermissionsData;
};
export type WorkspaceSentInvitationPermissionsData = {
  delete: boolean;
};
export type WorkspaceSentInvitationResourceData = {
  id: number;
  workspace_id: number;
  workspace_name: string | null;
  workspace_users_count: number | null;
  email: string;
  role: string;
  expires_at: string;
  invited_by: { name: string };
  can: WorkspaceSentInvitationPermissionsData;
};
export type WorkspaceStoreRequestData = {
  name: string;
  is_personal: boolean;
};
export type WorkspaceUpdateRequestData = {
  name: string | null;
  is_personal: boolean | null;
};
