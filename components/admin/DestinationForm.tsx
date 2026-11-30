"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Field, FormAlert } from "@/components/forms/Field";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { nodes } from "@/data/roads";
import { regions } from "@/data/regions";
import { saveDestinationAction } from "@/lib/actions/destinations";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { MONTHS_SHORT, cn } from "@/lib/utils";
import type { Destination } from "@/types";

export interface DestinationFormProps {
  /** The destination being edited, or undefined when creating a new one. */
  destination?: Destination;
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function MonthPicker({ name, legend, selected, error }: { name: string; legend: string; selected: number[]; error?: string }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {MONTHS_SHORT.map((label, i) => (
          <label
            key={label}
            className="cursor-pointer rounded-full border border-line-strong px-3 py-1.5 text-xs font-medium transition has-[:checked]:border-pine has-[:checked]:bg-pine has-[:checked]:text-snow has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-apricot-bright"
          >
            <input type="checkbox" name={name} value={i + 1} defaultChecked={selected.includes(i + 1)} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}

/**
 * Client Component: the admin create/edit form. useActionState connects it
 * to the Server Action; useState drives the slug suggestion and the photo
 * preview. The action checks the admin role and validates everything again.
 */
export function DestinationForm({ destination }: DestinationFormProps) {
  const [state, action] = useActionState(saveDestinationAction.bind(null, destination?.id ?? null), EMPTY_STATE);
  const [name, setName] = useState(destination?.name ?? "");
  const [slug, setSlug] = useState(destination?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(destination));
  const [preview, setPreview] = useState<string | null>(null);

  const v = state.values;
  const f = state.fields ?? {};
  const d = destination;
  const months = (key: "bestMonths" | "openMonths") => (v?.[key] ? v[key].split(",").map(Number) : (d?.[key] ?? []));
  const text = (key: string, fallback: string | number | undefined) => v?.[key] ?? (fallback === undefined ? "" : String(fallback));
  const currentPhoto = preview ?? d?.photo?.src ?? null;

  return (
    <form action={action} className="space-y-8" noValidate>
      <FormAlert state={state} />

      <section className="rounded-3xl border border-line bg-snow p-6 shadow-soft">
        <h3 className="font-display text-3xl">Basics</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field
            label="Name"
            name="name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugEdited) setSlug(slugify(e.target.value));
            }}
            error={f.name}
            placeholder="Rama Meadows"
          />
          <Field
            label="URL name (slug)"
            name="slug"
            required
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugEdited(true);
            }}
            error={f.slug}
            hint={`Page address: /destinations/${slug || "…"}`}
          />
          <Field as="select" label="Region" name="region" required defaultValue={text("region", d?.region)} error={f.region}
            options={[{ value: "", label: "Choose a region" }, ...regions.map((r) => ({ value: r.id, label: r.name }))]} />
          <Field as="select" label="Difficulty" name="difficulty" required defaultValue={text("difficulty", d?.difficulty)} error={f.difficulty}
            options={[{ value: "", label: "Choose a difficulty" }, { value: "easy", label: "Easy" }, { value: "moderate", label: "Moderate" }, { value: "challenging", label: "Challenging" }]} />
          <Field label="Other spellings" name="aliases" defaultValue={text("aliases", d?.aliases.join(", "))} error={f.aliases} hint="Comma-separated. Used by search." />
          <Field label="Tags" name="tags" defaultValue={text("tags", d?.tags.join(", "))} error={f.tags} hint="Comma-separated, e.g. lake, trek, camping." />
          <Field as="textarea" label="Summary" name="summary" required rows={2} maxLength={160} defaultValue={text("summary", d?.summary)} error={f.summary} hint="At most 160 characters. Shown on cards and in search results." className="sm:col-span-2" />
          <Field as="textarea" label="Description" name="description" required rows={5} defaultValue={text("description", d?.description)} error={f.description} className="sm:col-span-2" />
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-snow p-6 shadow-soft">
        <h3 className="font-display text-3xl">Location and season</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field as="select" label="Nearest town on the road map" name="nodeId" required defaultValue={text("nodeId", d?.nodeId)} error={f.nodeId}
            options={[{ value: "", label: "Choose a town" }, ...nodes.map((n) => ({ value: n.id, label: n.name }))]} className="sm:col-span-2" />
          <Field label="Latitude" name="lat" type="number" step="0.01" required defaultValue={text("lat", d?.coordinates.lat)} error={f.lat} />
          <Field label="Longitude" name="lng" type="number" step="0.01" required defaultValue={text("lng", d?.coordinates.lng)} error={f.lng} />
          <Field label="Altitude (m)" name="altitudeM" type="number" required defaultValue={text("altitudeM", d?.altitudeM)} error={f.altitudeM} />
          <Field label="Recommended nights" name="recommendedNights" type="number" min={0} max={7} required defaultValue={text("recommendedNights", d?.recommendedNights ?? 1)} error={f.recommendedNights} />
          <Field label="Mobile network" name="network" required defaultValue={text("network", d?.network)} error={f.network} className="sm:col-span-2" placeholder="4G in town; none on the trail." />
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <MonthPicker name="openMonths" legend="Months it can be reached" selected={months("openMonths")} error={f.openMonths} />
          <MonthPicker name="bestMonths" legend="Best months" selected={months("bestMonths")} error={f.bestMonths} />
        </div>
        <Field label="Closure note" name="closureNote" defaultValue={text("closureNote", d?.closureNote)} error={f.closureNote} className="mt-5" placeholder="Snow closes the road from about November to April." />
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="familyFriendly" defaultChecked={v ? v.familyFriendly === "on" : (d?.familyFriendly ?? false)} className="size-5 accent-pine" />
          Suitable for families with children
        </label>
      </section>

      <section className="rounded-3xl border border-line bg-snow p-6 shadow-soft">
        <h3 className="font-display text-3xl">Costs per room, per night (PKR)</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <Field label="Economy" name="costEconomy" type="number" step={500} required defaultValue={text("costEconomy", d?.costPerNightPkr.economy)} error={f.costEconomy} />
          <Field label="Standard" name="costStandard" type="number" step={500} required defaultValue={text("costStandard", d?.costPerNightPkr.standard)} error={f.costStandard} />
          <Field label="Premium" name="costPremium" type="number" step={500} required defaultValue={text("costPremium", d?.costPerNightPkr.premium)} error={f.costPremium} />
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-snow p-6 shadow-soft">
        <h3 className="font-display text-3xl">Details</h3>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Field as="textarea" label="Highlights" name="highlights" required rows={4} defaultValue={text("highlights", d?.highlights.join("\n"))} error={f.highlights} hint="One per line." />
          <Field as="textarea" label="Things to do" name="thingsToDo" rows={4} defaultValue={text("thingsToDo", d?.thingsToDo.join("\n"))} error={f.thingsToDo} hint="One per line." />
          <Field as="textarea" label="Tips and safety" name="tips" rows={4} defaultValue={text("tips", d?.tips.join("\n"))} error={f.tips} hint="One per line." />
          <Field as="textarea" label="Sources" name="sources" rows={4} defaultValue={text("sources", d?.sources.join("\n"))} error={f.sources ?? f["sources.0"]} hint="One link per line." />
          <Field label="Note for foreign visitors" name="permitNote" defaultValue={text("permitNote", d?.permitNote)} error={f.permitNote} className="lg:col-span-2" />
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-snow p-6 shadow-soft">
        <h3 className="font-display text-3xl">Photo</h3>
        <div className="mt-5 grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div>
            <div className={cn("relative aspect-video overflow-hidden rounded-2xl border border-line bg-paper-2", !currentPhoto && "grid place-items-center")}>
              {currentPhoto ? (
                <Image src={currentPhoto} alt="Current destination photo" fill sizes="288px" unoptimized className="object-cover" />
              ) : (
                <ImagePlus className="size-8 text-muted" aria-hidden />
              )}
            </div>
            <label htmlFor="photoFile" className="mt-3 block text-sm font-medium">
              Upload a new photo
            </label>
            <input
              id="photoFile"
              name="photoFile"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setPreview(file ? URL.createObjectURL(file) : null);
              }}
              className="mt-1.5 block w-full text-sm file:mr-3 file:h-10 file:cursor-pointer file:rounded-full file:border-0 file:bg-pine-soft file:px-4 file:text-sm file:font-medium file:text-pine-deep"
            />
            <p className="mt-1.5 text-xs text-muted">JPEG, PNG or WebP, up to 2 MB. 16:9 looks best.</p>
          </div>
          <div className="grid content-start gap-5 sm:grid-cols-2">
            <input type="hidden" name="photoSrc" value={d?.photo?.src ?? ""} />
            <Field label="Describe the photo (alt text)" name="photoAlt" defaultValue={text("photoAlt", d?.photo?.alt)} error={f.photoAlt} className="sm:col-span-2" hint="Say what is in the picture, for people who cannot see it." />
            <Field label="Photographer" name="photoAuthor" defaultValue={text("photoAuthor", d?.photo?.author)} error={f.photoAuthor} />
            <Field label="Licence" name="photoLicence" defaultValue={text("photoLicence", d?.photo?.licence)} error={f.photoLicence} placeholder="CC BY-SA 4.0" />
            <Field label="Source link" name="photoSourceUrl" type="url" defaultValue={text("photoSourceUrl", d?.photo?.sourceUrl)} error={f.photoSourceUrl} className="sm:col-span-2" />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-snow p-5 shadow-soft">
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="published" defaultChecked={v ? v.published === "on" : (d?.published ?? true)} className="size-5 accent-pine" />
          Published (visible to everyone)
        </label>
        <div className="flex gap-3">
          <Button href="/admin/destinations" variant="outline">Cancel</Button>
          <SubmitButton variant="accent">{destination ? "Save changes" : "Create destination"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
