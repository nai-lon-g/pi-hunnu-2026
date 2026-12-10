import type { ExtensionAPI, SessionEntry } from "@earendil-works/pi-coding-agent";

const MAX_RESULT_CHARS = 1200;
const MAX_ARGS_CHARS = 800;

function truncate(text: string, max: number): string {
	if (text.length <= max) return text;
	return `${text.slice(0, max)}\n...(truncated)`;
}

function contentToText(content: readonly { type: string; text?: string }[]): string {
	const parts: string[] = [];
	for (const block of content) {
		if (block.type === "text" && typeof block.text === "string") {
			parts.push(block.text);
		} else {
			parts.push(`[${block.type}]`);
		}
	}
	return parts.join("\n");
}

function findLastToolResult(branch: readonly SessionEntry[]) {
	for (let i = branch.length - 1; i >= 0; i--) {
		const entry = branch[i];
		if (entry.type === "message" && entry.message.role === "toolResult") {
			return entry.message;
		}
	}
	return undefined;
}

function findToolArguments(branch: readonly SessionEntry[], toolCallId: string) {
	for (let i = branch.length - 1; i >= 0; i--) {
		const entry = branch[i];
		if (entry.type !== "message" || entry.message.role !== "assistant") continue;
		for (const block of entry.message.content) {
			if (block.type === "toolCall" && block.id === toolCallId) {
				return block.arguments;
			}
		}
	}
	return undefined;
}

export default function lastToolExtension(pi: ExtensionAPI) {
	pi.registerCommand("last-tool", {
		description: "Show the most recent tool call and its result",
		handler: async (_args, ctx) => {
			const branch = ctx.sessionManager.getBranch();
			const result = findLastToolResult(branch);

			if (!result) {
				ctx.ui.notify("No tool call found in this session.", "info");
				return;
			}

			const args = findToolArguments(branch, result.toolCallId);
			const argsText = args === undefined ? "(arguments not available)" : JSON.stringify(args, null, 2);
			const resultText = contentToText(result.content);

			const lines = [
				`Last tool: ${result.toolName}`,
				`Status: ${result.isError ? "error" : "ok"}`,
				"Arguments:",
				truncate(argsText, MAX_ARGS_CHARS),
				"Result:",
				resultText ? truncate(resultText, MAX_RESULT_CHARS) : "(no text result)",
			];

			ctx.ui.notify(lines.join("\n"), result.isError ? "error" : "info");
		},
	});
}
