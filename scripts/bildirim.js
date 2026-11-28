import { notifyDeadlines, notifyForumPosts, notifyNewMaterials } from '../integrations/bildirim.js';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const mode = args.has('--materials') ? 'materials' : args.has('--forum') ? 'forum' : 'deadlines';

const handlers = {
  materials: notifyNewMaterials,
  forum: notifyForumPosts,
  deadlines: notifyDeadlines,
};
const result = handlers[mode]({ dryRun });

console.log(JSON.stringify({ mode, dryRun, ...result }));
