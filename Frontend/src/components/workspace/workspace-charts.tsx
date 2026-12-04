import { ArrowDown, ArrowRight, ArrowUp, Loader } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  TaskPriorityEnum,
  TaskPriorityEnumType,
  TaskStatusEnum,
  TaskStatusEnumType,
} from "@/constant";
import { AnalyticsResponseType } from "@/types/api.type";

// Status hues follow the board and calendar badges (gray, blue, yellow,
// purple, green), one step darker so thin marks stay readable. Every mark
// also has a text label, so colour is never the only cue.
const STATUSES: { value: TaskStatusEnumType; label: string; color: string }[] =
  [
    { value: TaskStatusEnum.BACKLOG, label: "Backlog", color: "bg-slate-500" },
    { value: TaskStatusEnum.TODO, label: "Todo", color: "bg-blue-500" },
    {
      value: TaskStatusEnum.IN_PROGRESS,
      label: "In progress",
      color: "bg-yellow-600",
    },
    {
      value: TaskStatusEnum.IN_REVIEW,
      label: "In review",
      color: "bg-purple-500",
    },
    { value: TaskStatusEnum.DONE, label: "Done", color: "bg-green-600" },
  ];

const PRIORITIES: {
  value: TaskPriorityEnumType;
  label: string;
  icon: typeof ArrowUp;
}[] = [
  { value: TaskPriorityEnum.HIGH, label: "High", icon: ArrowUp },
  { value: TaskPriorityEnum.MEDIUM, label: "Medium", icon: ArrowRight },
  { value: TaskPriorityEnum.LOW, label: "Low", icon: ArrowDown },
];

const pct = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 100) : 0;

type Analytics = AnalyticsResponseType["analytics"] | undefined;

const ChartCard = (props: {
  title: string;
  isLoading: boolean;
  empty: boolean;
  children: React.ReactNode;
}) => (
  <Card className="shadow-none w-full">
    <CardHeader className="pb-3">
      <CardTitle className="text-sm font-medium">{props.title}</CardTitle>
    </CardHeader>
    <CardContent>
      {props.isLoading ? (
        <Loader className="w-5 h-5 animate-spin text-muted-foreground" />
      ) : props.empty ? (
        <p className="text-sm text-muted-foreground">No tasks yet.</p>
      ) : (
        props.children
      )}
    </CardContent>
  </Card>
);

// One bar split into the five statuses, then a labelled legend with counts.
const StatusChart = ({ analytics }: { analytics: Analytics }) => {
  const total = analytics?.totalTasks || 0;
  const rows = STATUSES.map((s) => ({
    ...s,
    count: analytics?.byStatus?.[s.value] || 0,
  }));

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex h-3 w-full gap-0.5"
        role="img"
        aria-label={rows.map((r) => `${r.label} ${r.count}`).join(", ")}
      >
        {rows
          .filter((r) => r.count > 0)
          .map((r) => (
            <Tooltip key={r.value}>
              <TooltipTrigger asChild>
                <div
                  className={`${r.color} h-full rounded first:rounded-l-full last:rounded-r-full transition-opacity hover:opacity-80`}
                  style={{ width: `${pct(r.count, total)}%` }}
                />
              </TooltipTrigger>
              <TooltipContent>
                {r.label}: {r.count} {r.count === 1 ? "task" : "tasks"} (
                {pct(r.count, total)}%)
              </TooltipContent>
            </Tooltip>
          ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {rows.map((r) => (
          <li key={r.value} className="flex items-center gap-2 whitespace-nowrap">
            <span className={`size-2.5 shrink-0 rounded-full ${r.color}`} />
            <span className="text-muted-foreground">{r.label}</span>
            <span className="ml-auto font-medium tabular-nums">{r.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// One hue, bar length = count. Labels and counts sit beside each bar.
const PriorityChart = ({ analytics }: { analytics: Analytics }) => {
  const rows = PRIORITIES.map((p) => ({
    ...p,
    count: analytics?.byPriority?.[p.value] || 0,
  }));
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.value} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-3 text-sm">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <r.icon className="size-3.5" />
            {r.label}
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="h-2.5 w-full rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-opacity hover:opacity-80"
                  style={{ width: `${pct(r.count, max)}%` }}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {r.label} priority: {r.count}{" "}
              {r.count === 1 ? "task" : "tasks"}
            </TooltipContent>
          </Tooltip>
          <span className="text-right font-medium tabular-nums">{r.count}</span>
        </li>
      ))}
    </ul>
  );
};

// Share of each project's tasks that are done.
const ProjectProgress = ({ analytics }: { analytics: Analytics }) => {
  const projects = analytics?.byProject || [];
  if (projects.length === 0) {
    return <p className="text-sm text-muted-foreground">No projects yet.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {projects.map((p) => (
        <li key={p._id} className="flex flex-col gap-1.5 text-sm">
          <div className="flex items-center gap-2">
            <span>{p.emoji}</span>
            <span className="truncate">{p.name}</span>
            <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
              {p.done}/{p.total} done
            </span>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="h-2 w-full rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-green-600 transition-opacity hover:opacity-80"
                  style={{ width: `${pct(p.done, p.total)}%` }}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {p.name}: {pct(p.done, p.total)}% complete
            </TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
};

const WorkspaceCharts = (props: {
  analytics: Analytics;
  isLoading: boolean;
}) => {
  const { analytics, isLoading } = props;
  const empty = !analytics?.totalTasks;

  return (
    <TooltipProvider delayDuration={100}>
      <div className="mt-4 grid gap-4 md:gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <ChartCard title="Tasks by status" isLoading={isLoading} empty={empty}>
          <StatusChart analytics={analytics} />
        </ChartCard>
        <ChartCard
          title="Tasks by priority"
          isLoading={isLoading}
          empty={empty}
        >
          <PriorityChart analytics={analytics} />
        </ChartCard>
        <ChartCard title="Project progress" isLoading={isLoading} empty={false}>
          <ProjectProgress analytics={analytics} />
        </ChartCard>
      </div>
    </TooltipProvider>
  );
};

export default WorkspaceCharts;
