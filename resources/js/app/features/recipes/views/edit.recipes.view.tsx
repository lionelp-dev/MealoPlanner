import { RecipeFormCard } from '../components/recipe-form-card';
import { RecipeFormIngredientsSection } from '../components/recipe-form-ingredients-section';
import { RecipeFormStepsSection } from '../components/recipe-form-steps-section';
import { RecipeFormTagsSection } from '../components/recipe-form-tags-section';
import { useRecipesContextValue } from '../inertia.adapter';
import { viewRecipe } from '../repositories/recipes.repository';
import { useGenerateRecipeImage } from '../repositories/use-generate-recipe-image';
import { useUpdateRecipe } from '../repositories/use-update-recipe';
import { Typography } from '@/app/components/Typography';
import { PageContainer } from '@/app/components/page-container';
import { recipeUpdateRequestSchema } from '@/app/data/requests/recipe/schemas/recipe-update.request.schema';
import { RecipeUpdateRequest } from '@/app/data/requests/recipe/types';
import { useAppForm } from '@/app/hooks/form-hook';
import AppLayout from '@/app/layouts/app-layout';
import { base64ToFile } from '@/app/utils';
import { Head } from '@inertiajs/react';
import { useStore } from '@tanstack/react-form';
import {
  ChefHatIcon,
  ClipboardList,
  Image,
  Info,
  Salad,
  Sparkles,
} from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export function EditRecipesView() {
  const { t } = useTranslation();

  const { recipe, meal_times, generated_image_data_url } =
    useRecipesContextValue();

  const { updateRecipe } = useUpdateRecipe();

  const defaultValues: RecipeUpdateRequest = {
    id: recipe?.id ?? '',
    name: recipe?.name ?? '',
    description: recipe?.description ?? '',
    serving_size: recipe?.serving_size ?? 1,
    preparation_time: recipe?.preparation_time ?? 0,
    cooking_time: recipe?.cooking_time ?? 0,
    ingredients: recipe?.ingredients ?? [],
    steps: recipe?.steps ?? [],
    tags: recipe?.tags ?? [],
    meal_times: recipe?.meal_times ?? [],
    image: generated_image_data_url
      ? base64ToFile(generated_image_data_url, 'image')
      : null,
    remove_image: false,
  };

  const form = useAppForm({
    defaultValues,
    validators: {
      onChange: recipeUpdateRequestSchema,
    },
    onSubmit: ({ value }) => {
      updateRecipe(value, value.id);
    },
  });

  const {
    generateRecipeImage,
    processing: imageGenerating,
    errors: imageErrors,
  } = useGenerateRecipeImage();

  const { name, ingredients } = useStore(form.store, (state) => state.values);

  const handleGenerateImage = () => {
    generateRecipeImage(name, ingredients);
  };

  useEffect(() => {
    if (generated_image_data_url)
      form.setFieldValue(
        'image',
        base64ToFile(generated_image_data_url, 'image'),
      );
  }, [form, generated_image_data_url]);

  return (
    <AppLayout
      headerRightContent={
        <div className="flex min-w-0 items-center gap-3 sm:gap-8">
          <div className="flex min-w-0 flex-wrap justify-end gap-2 sm:gap-4">
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="btn max-w-full min-w-0 btn-secondary max-sm:btn-sm min-sm:pr-3.5 min-sm:pl-[23px]"
                  onClick={() => form.handleSubmit()}
                >
                  <Typography
                    as="span"
                    variant="body-sm"
                    tone="inherit"
                    className="min-w-0 truncate"
                  >
                    {isSubmitting
                      ? '...'
                      : t('recipes.form.saveButton', 'Enregistrer la recette')}
                  </Typography>
                  <ChefHatIcon className="h-4 max-md:hidden" />
                </button>
              )}
            </form.Subscribe>
            <button
              type="button"
              className="btn max-sm:hidden"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                if (recipe) viewRecipe(recipe.id);
              }}
            >
              {t('common.buttons.cancel', 'Cancel')}
            </button>
          </div>
        </div>
      }
    >
      {recipe && <Head title={t('recipes.edit.pageTitle', 'Edit recipe')} />}
      <PageContainer size="default">
        <Typography as="h1" variant="heading" tone="secondary" className="mb-6">
          {t('recipes.edit.title', 'Edit recipe')}
        </Typography>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
          className="flex w-full min-w-0 flex-col gap-6"
        >
          <div className="grid w-full min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)] lg:gap-6">
            <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
              <RecipeFormCard
                title="Informations générales"
                icon={ClipboardList}
                className="order-1 lg:order-none"
              >
                <form.AppField
                  name="name"
                  validators={{
                    onChange: recipeUpdateRequestSchema.shape.name,
                    onBlur: recipeUpdateRequestSchema.shape.name,
                  }}
                  children={(field) => (
                    <field.TextField
                      label={t('recipes.form.nameLabel', 'Recipe name')}
                      placeholder={t(
                        'recipes.form.namePlaceholder',
                        'Enter recipe name',
                      )}
                    />
                  )}
                />

                <form.AppField
                  name="description"
                  validators={{
                    onChange: recipeUpdateRequestSchema.shape.description,
                    onBlur: recipeUpdateRequestSchema.shape.description,
                  }}
                  children={(field) => (
                    <field.TextAreaField
                      label={t('recipes.form.descriptionLabel', 'Description')}
                      placeholder={t(
                        'recipes.form.descriptionPlaceholder',
                        'Describe your recipe',
                      )}
                      rows={5}
                    />
                  )}
                />
              </RecipeFormCard>

              <RecipeFormCard
                title={`${t('recipes.form.ingredientsTitle', 'Ingredients')}`}
                icon={Salad}
                className="order-4 lg:order-none"
              >
                <RecipeFormIngredientsSection
                  form={form}
                  fields={{ ingredients: 'ingredients' }}
                  title=""
                />
              </RecipeFormCard>

              <RecipeFormCard
                title={t('recipes.form.stepsTitle', 'Steps')}
                icon={ChefHatIcon}
                className="order-5 lg:order-none"
              >
                <RecipeFormStepsSection
                  form={form}
                  fields={{ steps: 'steps' }}
                  title=""
                />
              </RecipeFormCard>
            </div>

            <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
              <RecipeFormCard
                title={t('recipes.form.photoTitle', 'Photo')}
                icon={Image}
                className="order-2 lg:order-none"
              >
                {/* Composant ImageUpload existant */}
                <form.AppField
                  name="image"
                  validators={{
                    onChange: recipeUpdateRequestSchema.shape.image,
                  }}
                  children={(field) => {
                    return (
                      <field.ImageUploadField
                        value={field.state.value}
                        previewUrl={recipe?.image_url}
                        onChange={(file) => {
                          field.handleChange(file);
                          if (file) form.setFieldValue('remove_image', false);
                        }}
                        onRemove={() =>
                          form.setFieldValue('remove_image', true)
                        }
                      />
                    );
                  }}
                />
                {imageErrors &&
                  imageErrors.map((error) => (
                    <div key={error} className="alert-sm alert alert-error">
                      <Typography as="span" variant="caption">
                        {error}
                      </Typography>
                    </div>
                  ))}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleGenerateImage();
                  }}
                  disabled={imageGenerating || !name}
                  className="btn w-full max-w-full min-w-0 gap-2 border-secondary/20 whitespace-normal btn-soft btn-secondary"
                >
                  {imageGenerating ? (
                    <>
                      <span className="loading loading-xs loading-spinner"></span>
                      <Typography
                        as="span"
                        variant="body-sm"
                        tone="inherit"
                        className="min-w-0 truncate"
                      >
                        {t(
                          'recipes.form.imageGeneration.generating',
                          'Génération...',
                        )}
                      </Typography>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <Typography
                        as="span"
                        variant="body-sm"
                        tone="inherit"
                        className="min-w-0 truncate"
                      >
                        {t(
                          'recipes.form.imageGeneration.button',
                          'Générer avec IA',
                        )}
                      </Typography>
                    </>
                  )}
                </button>
              </RecipeFormCard>

              <RecipeFormCard
                title={t('recipes.form.detailsTitle', 'Détails')}
                icon={Info}
                className="order-3 lg:order-none"
              >
                <form.AppField
                  name="meal_times"
                  mode="array"
                  validators={{
                    onChange: recipeUpdateRequestSchema.shape.meal_times,
                    onBlur: recipeUpdateRequestSchema.shape.meal_times,
                  }}
                  children={(field) => {
                    const options = (meal_times ?? []).map((mt) => ({
                      value: mt.id,
                      label: mt.name,
                      slug: mt.slug,
                    }));

                    return (
                      <field.MealTimesCheckboxField
                        options={options}
                        label={t('recipes.form.mealTimesTitle', 'Meal times')}
                      />
                    );
                  }}
                />

                <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-3">
                  <form.AppField
                    name="serving_size"
                    validators={{
                      onChange: recipeUpdateRequestSchema.shape.serving_size,
                    }}
                    children={(field) => (
                      <field.NumberField
                        value={field.state.value}
                        label={t(
                          'recipes.form.servingSizeLabel',
                          'Nombre de portions',
                        )}
                        placeholder="1"
                        min="1"
                        max="50"
                      />
                    )}
                  />

                  <form.AppField
                    name="preparation_time"
                    validators={{
                      onChange:
                        recipeUpdateRequestSchema.shape.preparation_time,
                    }}
                    children={(field) => (
                      <field.NumberField
                        value={field.state.value}
                        label={t(
                          'recipes.form.preparationTimeLabel',
                          'Preparation time (minutes)',
                        )}
                        placeholder="0"
                        min="0"
                      />
                    )}
                  />

                  <form.AppField
                    name="cooking_time"
                    validators={{
                      onChange: recipeUpdateRequestSchema.shape.cooking_time,
                    }}
                    children={(field) => (
                      <field.NumberField
                        value={field.state.value}
                        label={t(
                          'recipes.form.cookingTimeLabel',
                          'Cooking time (minutes)',
                        )}
                        placeholder="0"
                        min="0"
                      />
                    )}
                  />
                </div>

                <RecipeFormTagsSection form={form} fields={{ tags: 'tags' }} />
              </RecipeFormCard>
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap justify-end gap-2 sm:gap-4">
            <button
              type="button"
              className="btn max-w-full min-w-0"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                if (recipe) viewRecipe(recipe.id);
              }}
            >
              {t('common.buttons.cancel', 'Cancel')}
            </button>
            <form.AppForm>
              <form.SubmitButton className="max-w-full min-w-0 pr-3.5 pl-[23px]">
                <Typography
                  as="span"
                  variant="body-sm"
                  tone="inherit"
                  className="min-w-0 truncate"
                >
                  {t('recipes.form.saveButton', 'Enregistrer la recette')}
                </Typography>
                <ChefHatIcon className="h-4" />
              </form.SubmitButton>
            </form.AppForm>
          </div>
        </form>
      </PageContainer>
    </AppLayout>
  );
}
