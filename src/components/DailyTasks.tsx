import { useState } from 'react'
import { Heart, CheckCircle, Gift, Calendar, ChevronDown, ChevronUp, Cookie, Gamepad2, Sparkles } from 'lucide-react'
import { useTaskStore } from '@/store/useTaskStore'
import type { DailyTask } from '@/utils/storage'

function TaskIcon({ type }: { type: string }) {
  switch (type) {
    case 'feed':
      return <Cookie className="w-5 h-5 text-orange-500" />
    case 'play':
      return <Gamepad2 className="w-5 h-5 text-green-500" />
    case 'checkin':
      return <Calendar className="w-5 h-5 text-blue-500" />
    default:
      return <Sparkles className="w-5 h-5 text-amber-500" />
  }
}

function TaskItem({ task }: { task: DailyTask }) {
  const claimReward = useTaskStore((state) => state.claimReward)
  const progressPercent = Math.min(100, (task.progress / task.target) * 100)

  return (
    <div className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${
      task.claimed
        ? 'bg-gray-50 opacity-60'
        : task.completed
        ? 'bg-amber-50 ring-1 ring-amber-200'
        : 'bg-white border border-gray-100'
    }`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
        task.claimed ? 'bg-gray-100' : task.completed ? 'bg-amber-100' : 'bg-gray-50'
      }`}>
        <TaskIcon type={task.type} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className={`text-sm font-medium ${
            task.claimed ? 'text-gray-400' : 'text-gray-700'
          }`}>
            {task.description}
          </span>
          <span className={`text-xs font-bold ${
            task.claimed ? 'text-gray-400' : 'text-amber-500'
          }`}>
            +{task.reward} ♥
          </span>
        </div>

        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              task.claimed
                ? 'bg-gray-300'
                : task.completed
                ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                : 'bg-gradient-to-r from-blue-400 to-blue-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-400">
            {task.progress}/{task.target}
          </span>
          {task.claimed ? (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              已领取
            </span>
          ) : task.completed ? (
            <button
              onClick={() => claimReward(task.id)}
              className="text-xs font-bold text-amber-600 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-full transition-colors flex items-center gap-1"
            >
              <Gift className="w-3 h-3" />
              领取
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function DailyTasks() {
  const [expanded, setExpanded] = useState(false)
  const { tasks, heartPoints, consecutiveCheckinDays, lastCheckinDate, checkin, getCanClaimWeeklyBonus, claimWeekly, getUncompletedCount } = useTaskStore()

  const today = new Date().toDateString()
  const hasCheckedInToday = lastCheckinDate === today
  const canClaimWeekly = getCanClaimWeeklyBonus()
  const uncompletedCount = getUncompletedCount()

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-white/50 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-white/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-lg">
            <Heart className="w-5 h-5 text-white fill-white" />
          </div>
          <div className="text-left">
            <div className="text-sm font-bold text-gray-700">每日任务</div>
            <div className="text-xs text-gray-400 flex items-center gap-2">
              <span>{heartPoints} 爱心积分</span>
              <span>·</span>
              <span>连续签到 {consecutiveCheckinDays} 天</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {uncompletedCount > 0 && (
            <span className="text-xs bg-rose-100 text-rose-500 font-bold px-2 py-0.5 rounded-full">
              {uncompletedCount} 待完成
            </span>
          )}
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-bold text-gray-700">每日签到</span>
              </div>
              <span className="text-xs text-amber-600 font-bold">
                +5 ♥
              </span>
            </div>

            <div className="flex gap-1 mb-3">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <div
                  key={day}
                  className={`flex-1 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                    day <= consecutiveCheckinDays
                      ? 'bg-blue-500 text-white shadow-md'
                      : day === consecutiveCheckinDays + 1 && !hasCheckedInToday
                      ? 'bg-blue-100 text-blue-500 border-2 border-dashed border-blue-300'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={checkin}
                disabled={hasCheckedInToday}
                className={`flex-1 py-2 px-4 rounded-xl text-sm font-bold transition-all ${
                  hasCheckedInToday
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:from-blue-400 hover:to-indigo-400 shadow-md hover:shadow-lg active:scale-95'
                }`}
              >
                {hasCheckedInToday ? '今日已签到' : '立即签到'}
              </button>

              <button
                onClick={claimWeekly}
                disabled={!canClaimWeekly}
                className={`py-2 px-4 rounded-xl text-sm font-bold transition-all flex items-center gap-1 ${
                  canClaimWeekly
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-300 hover:to-orange-400 shadow-md hover:shadow-lg active:scale-95'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Gift className="w-4 h-4" />
                周奖励
              </button>
            </div>

            {canClaimWeekly && (
              <p className="text-xs text-amber-600 mt-2 text-center">
                🎉 连续签到7天！可领取50爱心积分周奖励
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-gray-500 px-1">今日任务</div>
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
