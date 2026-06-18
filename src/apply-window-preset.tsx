import {
  Action,
  ActionPanel,
  Alert,
  closeMainWindow,
  confirmAlert,
  Icon,
  List,
  showHUD,
} from "@raycast/api";
import { PresetForm } from "./preset-form";
import { usePresets } from "./storage";
import { alignmentLabel, Preset, sizeLabel } from "./types";
import { applyPreset } from "./window";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function Command() {
  const { presets, isLoading, savePreset, deletePreset } = usePresets();

  async function apply(preset: Preset) {
    // Close Raycast first so focus returns to the user's previous app, which then becomes
    // the foreground window the preset targets.
    await closeMainWindow();
    await sleep(120);
    try {
      const app = await applyPreset(preset);
      await showHUD(`✦ Applied “${preset.name}” to ${app}`);
    } catch (error) {
      await showHUD(
        error instanceof Error ? error.message : "Failed to apply preset",
      );
    }
  }

  async function confirmDelete(preset: Preset) {
    const confirmed = await confirmAlert({
      title: `Delete “${preset.name}”?`,
      icon: Icon.Trash,
      primaryAction: { title: "Delete", style: Alert.ActionStyle.Destructive },
    });
    if (confirmed) await deletePreset(preset.id);
  }

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search presets to apply…">
      <List.EmptyView
        icon={Icon.AppWindow}
        title="No Window Presets"
        description="Create a preset to size and position the foreground window."
        actions={
          <ActionPanel>
            <Action.Push
              title="Create Preset"
              icon={Icon.Plus}
              target={<PresetForm onSave={savePreset} />}
            />
          </ActionPanel>
        }
      />

      {presets.map((preset) => (
        <List.Item
          key={preset.id}
          icon={Icon.AppWindow}
          title={preset.name}
          subtitle={sizeLabel(preset)}
          accessories={[{ text: alignmentLabel(preset) }]}
          actions={
            <ActionPanel>
              <ActionPanel.Section>
                <Action
                  title="Apply to Foreground Window"
                  icon={Icon.Window}
                  onAction={() => apply(preset)}
                />
              </ActionPanel.Section>
              <ActionPanel.Section>
                <Action.Push
                  title="Create Preset"
                  icon={Icon.Plus}
                  shortcut={{ modifiers: ["cmd"], key: "n" }}
                  target={<PresetForm onSave={savePreset} />}
                />
                <Action.Push
                  title="Edit Preset"
                  icon={Icon.Pencil}
                  shortcut={{ modifiers: ["cmd"], key: "e" }}
                  target={<PresetForm preset={preset} onSave={savePreset} />}
                />
                <Action
                  title="Delete Preset"
                  icon={Icon.Trash}
                  style={Action.Style.Destructive}
                  shortcut={{ modifiers: ["ctrl"], key: "x" }}
                  onAction={() => confirmDelete(preset)}
                />
              </ActionPanel.Section>
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
