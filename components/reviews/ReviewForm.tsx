"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { Field, FormAlert } from "@/components/forms/Field";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { saveReviewAction } from "@/lib/actions/account";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { cn } from "@/lib/utils";

export interface ReviewFormProps {
  destinationId: string;
  slug: string;
  current?: { rating: number; comment: string };
}

/**
 * Client Component: the star picker is interactive state (useState, hover
 * and click), and useActionState shows the Server Action's result.
 */
export function ReviewForm({ destinationId, slug, current }: ReviewFormProps) {
  const [state, action] = useActionState(saveReviewAction.bind(null, destinationId, slug), EMPTY_STATE);
  const [rating, setRating] = useState(current?.rating ?? 0);
  const [hover, setHover] = useState(0);

  return (
    <form action={action} className="mt-4 space-y-4" noValidate>
      <FormAlert state={state} />
      <fieldset>
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="mt-1.5 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-full p-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-apricot-bright" onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <Star className={cn("size-7 transition", n <= (hover || rating) ? "fill-apricot-bright stroke-apricot-bright" : "stroke-line-strong")} aria-hidden />
              <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
            </label>
          ))}
        </div>
        {state.fields?.rating && <p className="mt-1 text-sm text-danger">{state.fields.rating}</p>}
      </fieldset>
      <Field
        as="textarea"
        label="Your review"
        name="comment"
        rows={5}
        maxLength={600}
        required
        defaultValue={state.values?.comment ?? current?.comment}
        error={state.fields?.comment}
        placeholder="When did you go? What should others know?"
      />
      <SubmitButton variant="pine" pendingLabel="Publishing…">
        {current ? "Update review" : "Publish review"}
      </SubmitButton>
    </form>
  );
}
