import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('ingredient_categories', (table) => {
      table.integer('id').primary()
      table.string('slug').notNullable().unique()
      table.string('name').notNullable()
    })

    this.schema.createTable('meal_times', (table) => {
      table.integer('id').primary()
      table.string('slug').notNullable().unique()
      table.string('name').notNullable()
    })

    this.schema.createTable('recipes', (table) => {
      table.string('id').primary()
      table.string('name').notNullable().unique()
      table.string('description', 1000).notNullable()
      table.integer('serving_size').notNullable()
      table.integer('preparation_time').notNullable()
      table.integer('cooking_time').notNullable()
      table.text('image_data_url').notNullable()
    })

    this.schema.createTable('ingredients', (table) => {
      table.string('id').primary()
      table.string('name').notNullable()
      table.integer('category_id').notNullable().references('id').inTable('ingredient_categories')
    })

    this.schema.createTable('recipe_ingredient', (table) => {
      table.string('id').primary()
      table
        .string('recipe_id')
        .notNullable()
        .references('id')
        .inTable('recipes')
        .onDelete('CASCADE')
      table.string('ingredient_id').notNullable().references('id').inTable('ingredients')
      table.decimal('quantity', 10, 2).notNullable()
      table.string('unit').notNullable()
    })

    this.schema.createTable('steps', (table) => {
      table.string('id').primary()
      table
        .string('recipe_id')
        .notNullable()
        .references('id')
        .inTable('recipes')
        .onDelete('CASCADE')
      table.integer('order').notNullable()
      table.string('description', 1000).notNullable()
    })

    this.schema.createTable('tags', (table) => {
      table.string('id').primary()
      table.string('name').notNullable()
    })

    this.schema.createTable('recipe_tag', (table) => {
      table.string('id').primary()
      table
        .string('recipe_id')
        .notNullable()
        .references('id')
        .inTable('recipes')
        .onDelete('CASCADE')
      table.string('tag_id').notNullable().references('id').inTable('tags')
    })

    this.schema.createTable('recipe_meal_time', (table) => {
      table.string('id').primary()
      table
        .string('recipe_id')
        .notNullable()
        .references('id')
        .inTable('recipes')
        .onDelete('CASCADE')
      table.unique(['recipe_id'])
      table.integer('meal_time_id').notNullable().references('id').inTable('meal_times')
    })
  }

  async down() {
    this.schema.dropTable('recipe_meal_time')
    this.schema.dropTable('recipe_tag')
    this.schema.dropTable('tags')
    this.schema.dropTable('steps')
    this.schema.dropTable('recipe_ingredient')
    this.schema.dropTable('ingredients')
    this.schema.dropTable('recipes')
    this.schema.dropTable('meal_times')
    this.schema.dropTable('ingredient_categories')
  }
}
