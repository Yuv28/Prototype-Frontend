import StatChart from "../../../components/StatChart";
import ShotDepthHeatmap from "../../../components/ShotDepthHeatmapFixed";
export default function PlayerStats({ params }) {
  const { id } = params;

  const stats = {
    servePercentage: 65,
    winners: 12,
    unforcedErrors: 5,
    avgShotDepth: 7.2,
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">
        Player {id} Statistics
      </h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Serve %" value={`${stats.servePercentage}%`} />
        <StatCard label="Winners" value={stats.winners} />
        <StatCard label="Unforced Errors" value={stats.unforcedErrors} />
        <StatCard label="Avg Shot Depth" value={stats.avgShotDepth} />
      </div>

      {/* Chart goes BELOW the cards */}
      <div className="mt-8">
        <StatChart
          labels={["Serve %", "Winners", "Unforced Errors", "Avg Shot Depth"]}
          data={[
            stats.servePercentage,
            stats.winners,
            stats.unforcedErrors,
            stats.avgShotDepth,
          ]}
          title="Player Performance"
        />
      </div>
      <div className="mt-8">
        <ShotDepthHeatmap />
      </div>
    </div>
  );
}

function StatCard({ label, value, trend }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
      <p className="text-sm text-gray-500 uppercase tracking-wide">
        {label}
      </p>

      <div className="flex items-end justify-between mt-3">
        <p className="text-3xl font-semibold">
          {value}
        </p>

        {trend && (
          <span className={`text-sm font-medium ${
            trend > 0 ? "text-green-600" : "text-red-600"
          }`}>
            {trend > 0 ? `+${trend}%` : `${trend}%`}
          </span>
        )}
      </div>
    </div>
  );
}