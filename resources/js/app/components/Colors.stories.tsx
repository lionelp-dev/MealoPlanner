import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Colors',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;

const colors = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'info',
  'success',
  'warning',
  'error',
];

export const Palette: StoryObj<typeof meta> = {
  render: () => (
    <div className="grid h-full w-fit grid-cols-2 gap-4 text-base-content sm:gap-6">
      {['base', 'base-secondary'].map((family) => (
        <figure key={family} className="col-span-2">
          <div className="flex gap-4 sm:gap-6">
            {[100, 200, 300].map((shade) => (
              <div
                key={shade}
                className="grid h-14 w-[60px] place-items-center rounded-lg border border-base-content/10 text-lg sm:h-20 sm:w-[88px] sm:text-2xl"
                style={{ backgroundColor: `var(--color-${family}-${shade})` }}
              >
                {shade}
              </div>
            ))}
            <div
              className="grid h-14 w-[60px] place-items-center rounded-lg border border-base-content/10 text-lg font-black sm:h-20 sm:w-[88px] sm:text-2xl"
              style={{ backgroundColor: `var(--color-${family}-300)` }}
            >
              <span className="text-3xl sm:text-5xl">A</span>
            </div>
          </div>
          <figcaption className="mt-2 text-sm text-base-content/60 sm:text-base">
            {family}
          </figcaption>
        </figure>
      ))}
      {colors.map((color) => (
        <figure key={color}>
          <div className="flex gap-4 sm:gap-6">
            <div
              className="grid h-14 w-[60px] place-items-center rounded-lg border border-base-content/10 text-lg sm:h-20 sm:w-[88px] sm:text-2xl"
              style={{ backgroundColor: `var(--color-${color})` }}
            />
            <div
              className="grid h-14 w-[60px] place-items-center rounded-lg border border-base-content/10 text-lg font-black sm:h-20 sm:w-[88px] sm:text-2xl"
              style={{
                backgroundColor: `var(--color-${color})`,
                color: `var(--color-${color}-content)`,
              }}
            >
              <span className="text-3xl sm:text-5xl">A</span>
            </div>
          </div>
          <figcaption className="mt-2 text-sm text-base-content/60 sm:text-base">
            {color}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};
