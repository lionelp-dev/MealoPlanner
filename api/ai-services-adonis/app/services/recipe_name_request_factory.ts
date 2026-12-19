import type { RecipeGenerationInput } from '../data/requests/recipe/recipe_generation.request.schema.ts'
import type { RecipeNameRequest } from '../data/requests/recipe/recipe_name_generation.request.schema.ts'
import type { MealTime } from '../data/requests/recipe/entities/meal_time.schema.ts'
import { MEAL_TIMES } from '../data/recipe_catalog.ts'

export class RecipeNameRequestFactory {
  create({
    count,
    prompt,
    diet,
    restrictions,
    styles,
    effort,
    selectedMealTimes,
  }: RecipeGenerationInput): RecipeNameRequest[] {
    return Array.from({ length: count }, (_, index) => ({
      prompt,
      diet,
      restrictions,
      styles,
      effort,
      requiredMealTimeSlug: this.getMealTimeSlug(index, selectedMealTimes),
    }))
  }

  private getMealTimeSlug(index: number, selectedMealTimes: MealTime[]): MealTime {
    if (selectedMealTimes.length > 0) {
      return selectedMealTimes[index % selectedMealTimes.length]
    }

    const randomMealTime = this.getRandomMealTime()

    if (!randomMealTime) {
      throw new Error('Le catalogue des moments de repas est vide.')
    }

    return randomMealTime
  }

  private getRandomMealTime(): MealTime | undefined {
    const randomIndex = Math.floor(Math.random() * MEAL_TIMES.length)

    return MEAL_TIMES[randomIndex]?.slug
  }
}
