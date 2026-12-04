/**
 * 气泡文案表：工具名 → 一句话，命令名 → 一句话。
 *
 * 纯数据，不含判定；加工具或改语气只改这里。
 * 必须始终成立：每句都带具体对象，不说空话；不出现参数值（可能含 token 或内网地址）。
 * @module dsh-pet/src/host/tool-detail/copy
 */
import { fileTarget, filesTarget, firstStr, queryTarget, urlHost } from './target.ts';

/** 句子里可用的占位符：{target} 目标名、{cmd} 命令名。 */
export type CopyLine = string;

/** 从解析后的参数里取「目标」（文件名 / 搜索词 / 域名…）；取不到 → null。 */
type TargetPicker = (args: Record<string, unknown>) => string | null;

/** 只描述「怎么取目标」，不含任何文案（文案全部在下面的表里）。 */
export interface ToolRule {
  pick: TargetPicker;
  /**
   * 目标是不是路径：只有路径才做「太长只留文件名」的压缩。
   * 描述、搜索词、域名这类文本不该被 `/` 切开。
   */
  path?: boolean;
}

/** 文件名/图片类：每句都带 {target}。 */
const FILE_COPY: readonly CopyLine[] = [
  'Let me read {target}.',
  'What’s inside {target}?',
  'I’ll peek at {target} first.',
];

/** 写文件。 */
const WRITE_COPY: readonly CopyLine[] = [
  'Writing to {target}…',
  'I’ll write {target} in a sec.',
  'Adding a little to {target}.',
];

/** 改文件。 */
const EDIT_COPY: readonly CopyLine[] = [
  'Time to tweak {target}.',
  'I’ll edit {target}.',
  '{target} needs a little fix.',
];

/** 找文件。 */
const GLOB_COPY: readonly CopyLine[] = [
  'Where are the {target} files hiding?',
  'Looking for {target}…',
  'Which corner is {target} hiding in?',
];

/** 搜内容。 */
const GREP_COPY: readonly CopyLine[] = [
  'Where’s {target} hiding?',
  'Searching for {target}…',
  'Where does {target} appear?',
];

/** 给人看文件。 */
const PRESENT_COPY: readonly CopyLine[] = ['Let me show you {target}.', 'Take a look at {target}.', 'Here’s {target}!'];

/** 学技能。 */
const SKILL_COPY: readonly CopyLine[] = [
  'Learning a new trick: {target}.',
  'I’ll remember this one: {target}.',
  'Let me learn {target}.',
];

/** 委派子任务。 */
const SUBAGENT_COPY: readonly CopyLine[] = [
  'Getting a hand with {target}.',
  'I’ll ask a helper to check {target}.',
  'A helper is on {target}.',
];

/** 一个工具的文案：3 句带 {target} 的说法 + 目标太长时的一句纯氛围兜底。 */
export interface ToolCopy {
  readonly lines: readonly CopyLine[];
  /** 目标超过 TARGET_DISPLAY_MAX 时用：不出现文件名与工具名（气泡是氛围，不是信息面板） */
  readonly short: CopyLine;
}

/** 工具 → 文案。没列在这里的工具走 UNKNOWN_TOOL_LINE。 */
export const TOOL_COPY: Readonly<Record<string, ToolCopy>> = {
  read: { lines: FILE_COPY, short: 'Reading through the code.' },
  read_image: {
    lines: ['What does {target} look like?', 'Let me see {target}.', 'What’s in {target}?'],
    short: 'Taking a look at the image.',
  },
  write: { lines: WRITE_COPY, short: 'Writing a little something.' },
  edit: { lines: EDIT_COPY, short: 'This needs a tweak.' },
  str_replace_editor: { lines: EDIT_COPY, short: 'This needs a tweak.' },
  glob: { lines: GLOB_COPY, short: 'Hunting for files.' },
  grep: { lines: GREP_COPY, short: 'Searching around.' },
  present: { lines: PRESENT_COPY, short: 'I have something to show you.' },
  skill: { lines: SKILL_COPY, short: 'Learning a new trick.' },
  subagent: { lines: SUBAGENT_COPY, short: 'Asking for a hand.' },
  subagent_fork: { lines: SUBAGENT_COPY, short: 'Asking for a hand.' },
  workflow: {
    lines: ['Lining up the tasks. Here we go!', 'Let’s get those tasks organized.', 'One thing at a time.'],
    short: 'Queuing up the tasks.',
  },
  web_search: {
    lines: ['I’ll look up {target}.', 'Let’s search for {target}.', 'Checking the web for {target}.'],
    short: 'Looking that up online.',
  },
  web_fetch: {
    lines: ['Let’s see what’s on {target}.', 'I’ll read the page at {target}.', 'Checking what {target} says.'],
    short: 'Taking a peek online.',
  },
};

/** 未知工具：只说一句氛围话，不报工具名（`str_replace_editor` 这种名字上屏很怪）。 */
export const UNKNOWN_TOOL_LINE: CopyLine = 'Trying a tool…';

/** 兜底：没进表的命令（npm / python / node / tsc / eslint / docker…），短命令名会上屏。 */
export const COMMAND_FALLBACK: readonly CopyLine[] = ['Running {cmd}…', '{cmd} is running.', 'Putting {cmd} to work.'];

/** 兜底：命令名本身太长（如 Get-NetTCPConnection）时用，不带名字。 */
export const COMMAND_NAME_TOO_LONG: CopyLine = 'Running a command…';

const CD_COPY: readonly CopyLine[] = [
  'Switching directories first.',
  'Let’s go to that folder.',
  'Moving to a new working folder.',
];

const LS_COPY: readonly CopyLine[] = [
  'What’s in this folder?',
  'Let’s list what’s here.',
  'Looking through this folder.',
];

const CAT_COPY: readonly CopyLine[] = ['Let’s show the contents.', 'Checking what’s inside.', 'Reading the contents.'];

const MKDIR_COPY: readonly CopyLine[] = [
  'Making a new folder.',
  'Making room for some files.',
  'Creating a directory.',
];

const RM_COPY: readonly CopyLine[] = ['Tidying up the extras.', 'Taking this one out.', 'Cleaning up these files.'];

const MV_COPY: readonly CopyLine[] = ['Moving things around.', 'Putting this somewhere else.', 'Moving it over there.'];

const CP_COPY: readonly CopyLine[] = ['Making a spare copy.', 'Keeping a copy handy.', 'Copying that over.'];

const CURL_COPY: readonly CopyLine[] = [
  'Checking the endpoint.',
  'Giving the endpoint a little knock.',
  'Sending a request.',
];

const CHECKOUT_COPY: readonly CopyLine[] = [
  'Taking a look at that branch.',
  'Switching branches.',
  'Moving to another branch.',
];

/** 命令 / 「命令 子命令」→ 3 句候选（键一律小写，别名共用同一组）。 */
export const COMMAND_COPY: Readonly<Record<string, readonly CopyLine[]>> = {
  cd: CD_COPY,
  'set-location': CD_COPY,
  ls: LS_COPY,
  dir: LS_COPY,
  'get-childitem': LS_COPY,
  cat: CAT_COPY,
  'get-content': CAT_COPY,
  mkdir: MKDIR_COPY,
  'new-item': MKDIR_COPY,
  rm: RM_COPY,
  del: RM_COPY,
  'remove-item': RM_COPY,
  mv: MV_COPY,
  'move-item': MV_COPY,
  cp: CP_COPY,
  'copy-item': CP_COPY,
  curl: CURL_COPY,
  'invoke-webrequest': CURL_COPY,

  // git：没命中子命令时用这一组
  git: ['Working on the Git repo.', 'Checking in with Git.', 'Doing a little Git work.'],
  'git status': ['Let’s see what’s changed.', 'Is the working tree clean?', 'Checking the repo status.'],
  'git diff': ['Let’s check the diff.', 'Which bits changed?', 'Comparing the changes.'],
  'git log': ['Let me peek at the commit history.', 'Checking the latest commits.', 'Looking back at the recent work.'],
  'git add': ['Staging these changes.', 'Into the staging area they go.', 'Getting the edits ready to commit.'],
  'git commit': ['Saving this work in a commit.', 'Making a commit.', 'Let’s commit this first.'],
  'git push': ['Sending the commits upstream.', 'Pushing these changes.', 'Time to update the remote.'],
  'git pull': ['Pulling the latest changes.', 'Bringing in the remote updates.', 'I’ll sync up first.'],
  'git fetch': ['Checking the remote for updates.', 'Taking a peek at the remote.', 'Fetching the latest refs.'],
  'git checkout': CHECKOUT_COPY,
  'git switch': CHECKOUT_COPY,
  'git branch': ['Which branches do we have?', 'Checking the branches.', 'Making a branch for later.'],
  'git merge': [
    'Bringing the branches together.',
    'Merging. Play nice, branches!',
    'Time to merge these lines of work.',
  ],
  'git rebase': ['Rebasing the commits.', 'Replaying the commits in order.', 'Tidying up the commit order.'],
  'git stash': ['Stashing the changes for now.', 'Setting these edits aside.', 'Tucking those edits away.'],
  'git clone': ['Cloning the whole repo.', 'Making a local copy of the repo.', 'Cloning it for a closer look.'],
  'git reset': ['Resetting to an earlier state.', 'Backing up a few steps.', 'Restoring the previous state.'],
  'git tag': ['Tagging this point in the history.', 'Adding a version tag.', 'Marking a milestone.'],
};

/**
 * 语义已由别处表达、不该进气泡的工具：
 * `todo_write` 的文案本身就是气泡正文（写它等于自己盖自己）；`ask_user_question` 与 goal 系已有
 * 专门档位（waiting / success / error）；`exit_plan_mode` 是纯内部调度。
 * 这些报出来不是重复就是噪音。
 */
export const SILENT_TOOLS: ReadonlySet<string> = new Set([
  'todo_write',
  'ask_user_question',
  'create_goal',
  'get_goal',
  'update_goal',
  'exit_plan_mode',
]);

/** 取目标的方式（与文案表按工具名关联；pwsh 不在这里，它走命令表）。 */
export const TOOL_RULES: Readonly<Record<string, ToolRule>> = {
  read: { pick: fileTarget, path: true },
  read_image: { pick: fileTarget, path: true },
  write: { pick: fileTarget, path: true },
  edit: { pick: fileTarget, path: true },
  str_replace_editor: { pick: fileTarget, path: true },
  glob: { pick: (args) => firstStr(args, ['pattern', 'path']) },
  grep: { pick: (args) => firstStr(args, ['pattern', 'path']) },
  web_fetch: { pick: urlHost },
  web_search: { pick: queryTarget },
  subagent: { pick: (args) => firstStr(args, ['description']) },
  subagent_fork: { pick: (args) => firstStr(args, ['description']) },
  workflow: { pick: (args) => firstStr(args, ['name', 'description']) },
  skill: { pick: (args) => firstStr(args, ['name']) },
  present: { pick: filesTarget, path: true },
};
