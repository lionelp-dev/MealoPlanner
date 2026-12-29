import RecipeDetailPanel from '../../recipes/components/recipe-detail-panel';
import RecipeDetailPanelContainer from '../../recipes/components/recipe-detail-panel-container';
import { useRecipeDetailPanel } from '../../recipes/hooks/use-recipe-detail-panel';
import MealPlanDayHeader from '../components/meal-plan-day-header';
import MealPlanDialog from '../components/meal-plan-dialog';
import { MealPlanRecipeCard } from '../components/meal-plan-dialog-recipe-card';
import { MealPlanGenerationPopover } from '../components/meal-plan-generation-popover';
import MealPlanSlots from '../components/meal-plan-slots';
import MealPlanningSmallScreenDayNavigator from '../components/meal-planning-small-screen-day-navigator';
import { useMealPlanDayNavigation } from '../hooks/use-meal-plan-day-navigation';
import { useMealPlanNavigation } from '../hooks/use-meal-plan-navigation';
import { useWeekPlannedMeals } from '../hooks/use-week-meal-plan';
import { usePlannedMealsContextValue } from '../inertia.adapter';
import { NavWorkspaceSwitcher } from '@/app/components/nav-workspace-switcher';
import { PageContainer } from '@/app/components/page-container';
import WeekSelector from '@/app/components/week-selector';
import AppLayout from '@/app/layouts/app-layout';
import { Head, InfiniteScroll } from '@inertiajs/react';
import { type CSSProperties, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export function MealPlanningIndexView() {
  const { t } = useTranslation();

  const { recipes, weekStart, workspace_data, can } =
    usePlannedMealsContextValue();

  const { weekPlannedMeals } = useWeekPlannedMeals();

  const {
    activeDayId,
    stickyRef,
    stickyHeight,
    lastDayMinHeight,
    contentRef,
    scrollToDay,
  } = useMealPlanDayNavigation(weekStart);

  const { currentWeek, goToToday, goToPreviousWeek, goToNextWeek } =
    useMealPlanNavigation({
      scrollToDay,
      weekStart,
    });

  const {
    setSelectedRecipe,
    displayedRecipe,
    isRecipeDetailMounted,
    isRecipeDetailVisible,
    closeRecipeDetail,
  } = useRecipeDetailPanel();
  const [detailPanelHeight, setDetailPanelHeight] = useState<number | null>(
    null,
  );

  useEffect(() => {
    const scroller = contentRef.current;

    if (!scroller) return;

    const updateDetailPanelHeight = () => {
      const styles = window.getComputedStyle(scroller);
      const paddingTop = Number.parseFloat(styles.paddingTop) || 0;
      const paddingBottom = Number.parseFloat(styles.paddingBottom) || 0;

      setDetailPanelHeight(
        Math.max(0, scroller.clientHeight - paddingTop - paddingBottom),
      );
    };

    updateDetailPanelHeight();

    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(updateDetailPanelHeight);

    resizeObserver?.observe(scroller);
    window.addEventListener('resize', updateDetailPanelHeight);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateDetailPanelHeight);
    };
  }, [contentRef]);

  const detailPanelStyle = {
    '--meal-planning-detail-panel-height': detailPanelHeight
      ? `${detailPanelHeight}px`
      : undefined,
  } as CSSProperties;

  return AppLayout({
    renderHeaderLeftContent: ({ mobileSidebarTrigger }) => (
      <WeekSelector
        currentWeek={currentWeek}
        leadingContent={mobileSidebarTrigger}
        onTodayClick={goToToday}
        onPreviousWeekClick={goToPreviousWeek}
        onNextWeekClick={goToNextWeek}
      />
    ),
    headerRightContent: (
      <div className="flex items-end gap-2.5 max-lg:flex-col min-lg:flex-row-reverse">
        <NavWorkspaceSwitcher workspace_data={workspace_data} can={can} />
        {can.generate_meal_plan && <MealPlanGenerationPopover />}
      </div>
    ),
    children: (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <MealPlanningSmallScreenDayNavigator
          activeDayId={activeDayId}
          days={weekPlannedMeals}
          onSelectDay={scrollToDay}
          stickyRef={stickyRef}
        />
        <PageContainer ref={contentRef} size="wide" className="py-6.75">
          <Head title={t('mealPlanning.pageTitle', 'Meal Planning')}></Head>

          <div
            className="flex w-full max-w-full min-w-0 gap-6"
            style={detailPanelStyle}
          >
            <div className="@container/days min-w-0 flex-1">
              <div
                className={`grid grid-cols-1 gap-x-6.5 gap-y-5.75 lg:grid-cols-2 lg:@min-[1012px]/days:grid-cols-3 ${
                  isRecipeDetailMounted
                    ? ''
                    : 'lg:@min-[1358px]/days:grid-cols-4'
                }`}
              >
                {weekPlannedMeals.map((dayPlannedMeals, index) => {
                  const { date } = dayPlannedMeals;
                  const dayId = date.toISODate();
                  const isLastDay = index === weekPlannedMeals.length - 1;

                  return (
                    <div
                      key={dayId}
                      id={dayId ? `planning-day-marker-${dayId}` : undefined}
                      className="flex w-full min-w-0 flex-col gap-3 rounded-xl bg-white px-2.5 py-3 pb-3.25"
                      style={{
                        ...(isLastDay && lastDayMinHeight
                          ? { minHeight: lastDayMinHeight }
                          : {}),
                        scrollMarginTop: stickyHeight || undefined,
                      }}
                    >
                      <MealPlanDayHeader dayPlannedMeals={dayPlannedMeals} />
                      <MealPlanSlots
                        dayPlannedMeals={dayPlannedMeals}
                        onSelectRecipe={setSelectedRecipe}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <RecipeDetailPanelContainer
              isMounted={isRecipeDetailMounted}
              isVisible={isRecipeDetailVisible}
              className="rounded-xl bg-base-100 shadow-sm min-lg:top-0 min-lg:h-[var(--meal-planning-detail-panel-height)] min-lg:w-[36rem] min-lg:min-w-[35rem]"
            >
              {displayedRecipe && (
                <RecipeDetailPanel
                  recipe={displayedRecipe}
                  onClose={closeRecipeDetail}
                />
              )}
            </RecipeDetailPanelContainer>

            {can.create_planned_meal && (
              <MealPlanDialog>
                <div className="overflow-y-scroll">
                  <InfiniteScroll data="recipes">
                    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fill,minmax(min(20rem,100%),1fr))] gap-x-5.25 gap-y-5">
                      {recipes.data.map((recipe) => {
                        return (
                          <MealPlanRecipeCard key={recipe.id} recipe={recipe} />
                        );
                      })}
                    </div>
                  </InfiniteScroll>
                </div>
              </MealPlanDialog>
            )}
          </div>
        </PageContainer>
      </div>
    ),
  });
}
