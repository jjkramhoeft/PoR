import type { Character } from "../rules/character";
import type { Num, Step, Test, Treasure } from "./script";

/**
 * The council clerk's commissions, and the hirelings of the training
 * halls. [FAQ 6.2.2], [FAQ 4.2]
 *
 * A commission is a task with a reward. The clerk first pays for every
 * task that has been done, whether it was accepted or not, then lists the
 * tasks on offer. [C64], [Manual] Its state is a flag named
 * `commission.<id>`: 0 not yet taken, 1 accepted, 2 paid.
 */
export interface Commission {
  id: string;
  /** The line in the clerk's list. */
  title: string;
  /** What the clerk says when it is accepted. */
  terms: string;
  /** When the clerk offers it; always, if left out. */
  offered?: Test;
  /** When it counts as done. */
  done: Test;
  /** What the clerk says on paying. */
  thanks: string;
  reward: Treasure & { experience?: Num };
}

export function commissionFlag(id: string): string {
  return `commission.${id}`;
}

/** The steps of a visit to the clerk, for a list of commissions. */
export function clerkSteps(commissions: readonly Commission[], nothing = "THE CLERK HAS NO WORK FOR YOU TODAY."): Step[] {
  const steps: Step[] = [];
  for (const c of commissions) {
    const flag = commissionFlag(c.id);
    const pay: Step[] = [{ do: "text", text: c.thanks, clear: true }, { do: "pause" }];
    if (c.reward.experience !== undefined) pay.push({ do: "experience", each: c.reward.experience });
    pay.push({ do: "treasure", coins: c.reward.coins, items: c.reward.items }, { do: "set", flag, to: 2 });
    steps.push({ do: "if", test: { all: [c.done, { flag, not: 2 }] }, then: pay });
  }
  const open = (c: Commission): Test => {
    const fresh: Test = { flag: commissionFlag(c.id), is: 0 };
    const undone: Test = { not: c.done };
    return c.offered ? { all: [fresh, undone, c.offered] } : { all: [fresh, undone] };
  };
  steps.push({
    do: "if",
    test: { any: commissions.map(open) },
    then: [
      {
        do: "menu",
        vertical: true,
        prompt: "THE CLERK READS OUT THE COUNCIL'S COMMISSIONS.",
        options: [
          ...commissions.map((c) => ({
            label: c.title,
            when: open(c),
            then: [{ do: "set", flag: commissionFlag(c.id), to: 1 }, { do: "text", text: c.terms, clear: true }] as Step[],
          })),
          { label: "NONE OF THEM", then: [{ do: "text", text: "", clear: true }] as Step[] },
        ],
      },
    ],
    else: [{ do: "text", text: nothing, clear: true }],
  });
  return steps;
}

const hirelings = new Map<string, () => Character>();

/** Add someone who can be hired, by id. Each call of `make` gives a fresh character. */
export function registerHireling(id: string, make: () => Character): void {
  hirelings.set(id, make);
}

export function hireling(id: string): (() => Character) | undefined {
  return hirelings.get(id);
}
