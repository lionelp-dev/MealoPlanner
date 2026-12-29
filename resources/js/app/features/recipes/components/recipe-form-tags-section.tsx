import { useRecipesContextValue } from '../inertia.adapter';
import { useSearchTags } from '../repositories/use-search-tags';
import { Typography } from '@/app/components/Typography';
import FormFieldLayout from '@/app/components/ui/form-field-layout';
import { tagRequestSchema } from '@/app/data/requests/recipe/schemas/entities/tag.request.schema';
import { recipeSearchRequestSchema } from '@/app/data/requests/recipe/schemas/recipe-search.request.schema';
import { recipeStoreRequestSchema } from '@/app/data/requests/recipe/schemas/recipe-store.request.schema';
import { TagRequest } from '@/app/data/requests/recipe/types';
import { useAppForm, withFieldGroup } from '@/app/hooks/form-hook';
import { cn } from '@/app/lib/';
import { InfiniteScroll } from '@inertiajs/react';
import * as Popover from '@radix-ui/react-popover';
import { PlusIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounceValue } from 'usehooks-ts';

const defaultValues: { tags: TagRequest[] } = {
  tags: [],
};

export const RecipeFormTagsSection = withFieldGroup({
  defaultValues,
  render: function Render({ group }) {
    const { t } = useTranslation();
    const { url, tags_search_results } = useRecipesContextValue();
    const { searchTags } = useSearchTags();

    const form = useAppForm({
      defaultValues: { name: '' },
      validators: {
        onSubmit: tagRequestSchema,
        onChange: ({ value }) => {
          const result = recipeSearchRequestSchema.shape.tags_search.safeParse(
            value.name,
          );
          if (!result) return;
          setSearchTerm(value.name);
        },
      },
      onSubmit: ({ value }) => {
        group.pushFieldValue('tags', value);
        form.reset();
      },
    });

    const [debouncedValue, setSearchTerm] = useDebounceValue('', 300);

    useEffect(() => {
      if (debouncedValue) {
        searchTags(url, {
          tags_search: debouncedValue,
        });
      }
    }, [debouncedValue]);

    const [isPopoverOpen, setPopoverOpen] = useState<boolean>(false);

    return (
      <group.AppField
        name="tags"
        mode="array"
        validators={{
          onChange: recipeStoreRequestSchema.shape.tags,
          onBlur: recipeStoreRequestSchema.shape.tags,
        }}
        children={(tags_field) => (
          <FormFieldLayout
            label={t('recipes.form.tagsTitle', 'Tags')}
            className="w-full"
          >
            <div className="flex min-w-0 flex-col gap-6">
              <Popover.Root open={isPopoverOpen} onOpenChange={setPopoverOpen}>
                <Popover.Anchor className="flex min-w-0 flex-1">
                  <form.AppField
                    name="name"
                    children={(field) => (
                      <Popover.Trigger className="min-w-0 flex-1">
                        <div
                          className={cn(
                            `${tags_field.state.value && tags_field.state.value.length > 0 && 'input pt-2 pr-4 pb-4 pl-3'}`,
                            'flex h-fit w-full max-w-full min-w-0 flex-col items-start gap-4 text-left [&>div:first-of-type]:w-full [&>div:first-of-type]:min-w-0',
                          )}
                        >
                          <div
                            className={`min-w-0 ${tags_field.state.value && tags_field.state.value.length > 0 && 'py-2'}`}
                          >
                            <field.TextField
                              className={cn(
                                '-mb-1 w-full min-w-0 py-2',
                                tags_field.state.value &&
                                  tags_field.state.value.length > 0 &&
                                  'outline outline-base-300',
                                !tags_field.state.meta.isValid && 'input-error',
                                !field.state.meta.isValid && 'input-error',
                              )}
                              data-tag-input
                              value={field.state.value}
                              onChange={(e) => {
                                field.handleChange(e.target.value);
                              }}
                              onBlur={() => {
                                tags_field.handleBlur();
                              }}
                              placeholder={t(
                                'recipes.tags.namePlaceholder',
                                'Tag name',
                              )}
                              autoComplete="off"
                            />
                          </div>
                          {tags_field.state.value &&
                            tags_field.state.value.length > 0 && (
                              <div className="max-h-40 max-w-full overflow-y-scroll">
                                <div className="flex min-w-0 flex-wrap gap-3">
                                  {tags_field.state.value?.map((tag, index) => (
                                    <span
                                      key={index}
                                      className="badge flex max-w-full cursor-pointer content-center badge-secondary"
                                      onClick={() =>
                                        tags_field.removeValue(index)
                                      }
                                    >
                                      <Typography
                                        as="span"
                                        variant="body-sm"
                                        tone="inverse"
                                        className="min-w-0 truncate"
                                      >
                                        {tag.name}
                                      </Typography>
                                      <X size={14} />
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                        </div>
                      </Popover.Trigger>
                    )}
                  />
                </Popover.Anchor>
                <Popover.Portal>
                  <Popover.Content
                    side="top"
                    sideOffset={8}
                    align="start"
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    className="z-50 max-w-[calc(100vw-2rem)]"
                  >
                    {tags_search_results?.data &&
                      tags_search_results.data.length > 0 && (
                        <div className="flex max-w-full overflow-hidden rounded-sm border border-solid border-base-300 bg-base-100 p-1">
                          <div className="h-fit max-h-[10lh] max-w-full overflow-y-auto">
                            <InfiniteScroll
                              data="tags_search_results"
                              preserveUrl
                            >
                              {tags_search_results.data.map((tag) => (
                                <div
                                  key={tag.id}
                                  className="flex max-w-full cursor-pointer items-center justify-between rounded px-4 py-2 hover:bg-base-300"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    form.setFieldValue('name', tag.name);
                                    setPopoverOpen(false);
                                  }}
                                >
                                  <Typography
                                    as="span"
                                    variant="body-sm"
                                    weight="medium"
                                    className="min-w-0 truncate"
                                  >
                                    {tag.name}
                                  </Typography>
                                </div>
                              ))}
                            </InfiniteScroll>
                          </div>
                        </div>
                      )}
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>

              <form.Subscribe>
                {(state) => (
                  <button
                    type="button"
                    disabled={!state.canSubmit}
                    className="btn w-full max-w-full min-w-0 border-secondary/20 pl-6.5 btn-soft btn-secondary sm:w-fit"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      form.handleSubmit();
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    <Typography
                      as="span"
                      variant="body-sm"
                      tone="inherit"
                      className="min-w-0 truncate"
                    >
                      {t('recipes.tags.addButton', 'Add tag')}
                    </Typography>
                    <PlusIcon className="h-5 shrink-0 pt-[2px]" />
                  </button>
                )}
              </form.Subscribe>
            </div>
          </FormFieldLayout>
        )}
      />
    );
  },
});
