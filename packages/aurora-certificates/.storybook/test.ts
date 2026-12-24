/**
 * The one module the stories import Storybook's test helpers from.
 *
 * A play function takes `canvas` and `userEvent` from its context, and only
 * imports `expect`, `fn` and `within`, from here: `within` for what opens
 * outside the story, such as a dialog, in `document.body`. Storybook moved
 * its test helpers between major versions: when it moves them again, this
 * file changes, and the stories don't. ESLint forbids importing them
 * anywhere else in a story.
 */
// Import, then export: Storybook replaces `storybook/test` imports with the
// preview's own copy of the module, and its rewrite breaks on a re-export
// (`export … from`).
import { expect, fn, within } from 'storybook/test';

export { expect, fn, within };

/**
 * The axe context of a story that shows a Quanta Select. Its placeholder text
 * (`data-placeholder`, "Insert") uses Quanta's pigeon colour, below 4.5:1 on
 * the field. That colour belongs to Quanta, so the placeholder is left out of
 * the check here; the PR notes list it.
 */
export const QUANTA_SELECT_AXE_CONTEXT = {
  include: [['#storybook-root']],
  exclude: [['[data-placeholder]']],
};
