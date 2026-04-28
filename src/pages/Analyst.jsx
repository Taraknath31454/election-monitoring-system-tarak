import { useTranslation } from "react-i18next";
import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/ui/StatCard";
import { BarChart3, Users, Vote, TrendingUp, Activity } from "lucide-react";

function Analyst() {
  const { t } = useTranslation();
  return (
    <DashboardLayout role="analyst">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">{t("analyst.dashboard")}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Votes" value="12,540" icon={Vote} color="blue" />
        <StatCard label="Voter Turnout" value="68%" icon={Users} color="green" trend={3.2} />
        <StatCard label="Leading Candidate" value="Candidate A" icon={TrendingUp} color="purple" />
        <StatCard label="Live Updates" value="24" icon={Activity} color="amber" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-800/50 backdrop-blur-xl p-4 sm:p-6 rounded-2xl border border-white/10">
          <h2 className="text-lg sm:text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-accent-500" />
            Regional Vote Distribution
          </h2>
          <div className="space-y-4">
            {[
              { region: "North", votes: 3450, pct: 27 },
              { region: "South", votes: 4120, pct: 33 },
              { region: "East", votes: 2890, pct: 23 },
              { region: "West", votes: 2080, pct: 17 },
            ].map((item) => (
              <div key={item.region} className="group">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{item.region}</span>
                  <span className="text-gray-400">{item.votes.toLocaleString()} votes</span>
                </div>
                <div className="h-2 bg-dark-700/50 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-accent-500 to-purple-500 rounded-full transition-all duration-500 group-hover:brightness-110" style={{ width: item.pct + "%" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-dark-800/50 backdrop-blur-xl p-4 sm:p-6 rounded-2xl border border-white/10">
          <h2 className="text-lg sm:text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" />
            Candidate Performance
          </h2>
          <div className="space-y-4">
            {[
              { name: "Candidate A", votes: 6800, pct: 54, color: "from-accent-500 to-blue-500" },
              { name: "Candidate B", votes: 4200, pct: 34, color: "from-primary-500 to-orange-500" },
              { name: "Candidate C", votes: 1540, pct: 12, color: "from-green-500 to-emerald-500" },
            ].map((item) => (
              <div key={item.name} className="group">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{item.name}</span>
                  <span className="text-gray-400">{item.votes.toLocaleString()} votes</span>
                </div>
                <div className="h-2 bg-dark-700/50 rounded-full overflow-hidden">
                  <div className={"h-full bg-gradient-to-r " + item.color + " rounded-full transition-all duration-500 group-hover:brightness-110"} style={{ width: item.pct + "%" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Analyst;
