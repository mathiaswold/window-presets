import { Action, ActionPanel, Form, Icon, useNavigation } from "@raycast/api";
import { FormValidation, useForm } from "@raycast/utils";
import { HAlign, Preset, Unit, VAlign } from "./types";
import { newPresetId } from "./storage";

interface FormValues {
  name: string;
  width: string;
  widthUnit: Unit;
  height: string;
  heightUnit: Unit;
  hAlign: HAlign;
  vAlign: VAlign;
}

interface PresetFormProps {
  /** When provided, the form edits this preset; otherwise it creates a new one. */
  preset?: Preset;
  onSave: (preset: Preset) => Promise<void>;
}

function validatePositiveNumber(value?: string): string | undefined {
  if (!value || value.trim() === "") return "Required";
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "Enter a number greater than 0";
  return undefined;
}

export function PresetForm({ preset, onSave }: PresetFormProps) {
  const { pop } = useNavigation();
  const isEditing = preset !== undefined;

  const { handleSubmit, itemProps } = useForm<FormValues>({
    async onSubmit(values) {
      await onSave({
        id: preset?.id ?? newPresetId(),
        name: values.name.trim(),
        width: Number(values.width),
        widthUnit: values.widthUnit,
        height: Number(values.height),
        heightUnit: values.heightUnit,
        hAlign: values.hAlign,
        vAlign: values.vAlign,
      });
      pop();
    },
    initialValues: {
      name: preset?.name ?? "",
      width: preset ? String(preset.width) : "50",
      widthUnit: preset?.widthUnit ?? "percent",
      height: preset ? String(preset.height) : "100",
      heightUnit: preset?.heightUnit ?? "percent",
      hAlign: preset?.hAlign ?? "left",
      vAlign: preset?.vAlign ?? "top",
    },
    validation: {
      name: FormValidation.Required,
      width: validatePositiveNumber,
      height: validatePositiveNumber,
    },
  });

  return (
    <Form
      navigationTitle={isEditing ? "Edit Preset" : "Create Preset"}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title={isEditing ? "Save Preset" : "Create Preset"}
            icon={Icon.SaveDocument}
            onSubmit={handleSubmit}
          />
        </ActionPanel>
      }
    >
      <Form.TextField
        {...itemProps.name}
        title="Name"
        placeholder="e.g. Left Half"
      />

      <Form.Separator />

      <Form.TextField {...itemProps.width} title="Width" placeholder="50" />
      <Form.Dropdown {...itemProps.widthUnit} title="Width Unit">
        <Form.Dropdown.Item
          value="percent"
          title="Percent (%)"
          icon={Icon.Percent}
        />
        <Form.Dropdown.Item
          value="pixels"
          title="Pixels (px)"
          icon={Icon.Ruler}
        />
      </Form.Dropdown>

      <Form.TextField {...itemProps.height} title="Height" placeholder="100" />
      <Form.Dropdown {...itemProps.heightUnit} title="Height Unit">
        <Form.Dropdown.Item
          value="percent"
          title="Percent (%)"
          icon={Icon.Percent}
        />
        <Form.Dropdown.Item
          value="pixels"
          title="Pixels (px)"
          icon={Icon.Ruler}
        />
      </Form.Dropdown>

      <Form.Separator />

      <Form.Dropdown {...itemProps.hAlign} title="Horizontal Align">
        <Form.Dropdown.Item value="left" title="Left" icon={Icon.ArrowLeft} />
        <Form.Dropdown.Item value="center" title="Center" icon={Icon.Center} />
        <Form.Dropdown.Item
          value="right"
          title="Right"
          icon={Icon.ArrowRight}
        />
      </Form.Dropdown>
      <Form.Dropdown {...itemProps.vAlign} title="Vertical Align">
        <Form.Dropdown.Item value="top" title="Top" icon={Icon.ArrowUp} />
        <Form.Dropdown.Item value="center" title="Center" icon={Icon.Center} />
        <Form.Dropdown.Item
          value="bottom"
          title="Bottom"
          icon={Icon.ArrowDown}
        />
      </Form.Dropdown>

      <Form.Description text="Size is relative to the screen's visible area (excluding the menu bar and Dock). The preset applies to whichever window is in the foreground when you run it." />
    </Form>
  );
}
