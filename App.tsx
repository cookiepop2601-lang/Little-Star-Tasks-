import React, { useState, useEffect } from 'react';
import { 
  Sun, Moon, Utensils, Smile, Book, Zap, Droplet, Activity, Music, Gamepad, 
  Star, Heart, Trophy, Bath, Bed, Settings, CheckCircle, XCircle, Lock, 
  Plus, Trash2, RefreshCcw, Gift, Award, ArrowLeft, Sparkles
} from 'lucide-react';
import { generateEncouragement, generateTaskIdeas } from './services/geminiService';
import { RewardWheel } from './components/RewardWheel';
import { Task, Reward, TaskType, TaskStatus, AppState, ICONS_MAP } from './types';

// --- Constants & Initial Data ---
const INITIAL_TASKS: Task[] = [
  { id: '1', title: '早起 (7:30前)', icon: 'Sun', type: TaskType.DAILY, points: 5, scheduleTime: '07:30', streak: 0, totalCompleted: 0, targetDays: 30, active: true },
  { id: '2', title: '刷牙洗脸', icon: 'Droplet', type: TaskType.DAILY, points: 3, streak: 0, totalCompleted: 0, targetDays: 30, active: true },
  { id: '3', title: '吃完早餐', icon: 'Utensils', type: TaskType.DAILY, points: 3, streak: 0, totalCompleted: 0, targetDays: 30, active: true },
  { id: '4', title: '运动15分钟', icon: 'Activity', type: TaskType.DAILY, points: 10, streak: 0, totalCompleted: 0, targetDays: 30, active: true },
];

const INITIAL_REWARDS: Reward[] = [
  { id: 'r1', name: '看动画片30分钟', cost: 50, isRandom: false, icon: 'Monitor' },
  { id: 'r2', name: '买一个小玩具', cost: 200, isRandom: false, icon: 'Gift' },
  { id: 'w1', name: '神秘零食', cost: 20, isRandom: true },
  { id: 'w2', name: '去公园玩', cost: 20, isRandom: true },
  { id: 'w3', name: '讲两个故事', cost: 20, isRandom: true },
  { id: 'w4', name: '免做一次家务', cost: 20, isRandom: true },
];

const STORAGE_KEY = 'littlestar_app_data_v1';

// --- Helper Components ---

const IconComponent = ({ name, className }: { name: string, className?: string }) => {
  const icons: any = { Sun, Moon, Utensils, Smile, Book, Zap, Droplet, Activity, Music, Gamepad, Star, Heart, Trophy, Bath, Bed };
  const Icon = icons[name] || Star;
  return <Icon className={className} />;
};

const ProgressBar = ({ streak, target }: { streak: number, target: number }) => {
  const percentage = Math.min((streak / target) * 100, 100);
  return (
    <div className="w-full mt-2">
      <div className="flex justify-between text-xs text-gray-500 font-cute mb-1">
        <span>坚持 {streak} 天</span>
        <span>目标 {target} 天</span>
      </div>
      <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden relative">
        {/* 15 day milestone marker */}
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white z-10 opacity-50"></div>
        <div 
          className="h-full bg-gradient-to-r from-brand-green to-brand-blue transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      {streak >= 15 && streak < 30 && <div className="text-xs text-brand-orange mt-1 text-center">已达成半程里程碑！🎉</div>}
      {streak >= 30 && <div className="text-xs text-brand-purple mt-1 text-center">习惯养成大师！🏆</div>}
    </div>
  );
};

// --- Parent View Component ---
interface ParentViewProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  toggleParentMode: () => void;
}

const ParentView: React.FC<ParentViewProps> = ({ state, setState, toggleParentMode }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPoints, setNewTaskPoints] = useState(3);
  const [newTaskIcon, setNewTaskIcon] = useState('Star');
  const [activeSection, setActiveSection] = useState<'tasks' | 'stats'>('tasks');
  const [aiSuggestions, setAiSuggestions] = useState<Array<{title: string, points: number}>>([]);

  const addNewTask = () => {
    if (!newTaskTitle) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      icon: newTaskIcon,
      type: TaskType.DAILY,
      points: newTaskPoints,
      streak: 0,
      totalCompleted: 0,
      targetDays: 30,
      active: true
    };
    setState(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    setNewTaskTitle('');
  };

  const fetchSuggestions = async () => {
    const ideas = await generateTaskIdeas(5); // Assuming 5 years old default
    setAiSuggestions(ideas);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10 font-sans">
      <div className="bg-slate-800 text-white p-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <button onClick={toggleParentMode} className="mr-2"><ArrowLeft /></button>
          <h1 className="text-lg font-bold">家长控制台</h1>
        </div>
        <div className="text-sm text-slate-400">当前用户: {state.userName}</div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button 
            onClick={() => setActiveSection('tasks')}
            className={`pb-2 px-4 ${activeSection === 'tasks' ? 'border-b-2 border-slate-800 font-bold' : 'text-gray-500'}`}
          >
            任务管理
          </button>
          <button 
             onClick={() => setActiveSection('stats')}
             className={`pb-2 px-4 ${activeSection === 'stats' ? 'border-b-2 border-slate-800 font-bold' : 'text-gray-500'}`}
          >
            打卡记录
          </button>
        </div>

        {activeSection === 'tasks' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Task List */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5" /> 现有任务
              </h2>
              <div className="space-y-3">
                {state.tasks.map(task => (
                  <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <IconComponent name={task.icon} className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <div className="font-bold">{task.title}</div>
                        <div className="text-xs text-gray-500">奖励: {task.points}分 | 目标: {task.targetDays}天</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== task.id) }))}
                      className="text-red-400 hover:text-red-600 p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Task */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5" /> 添加新任务
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">任务名称</label>
                    <input 
                      type="text" 
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-slate-500 outline-none"
                      placeholder="例如：整理玩具"
                    />
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">奖励积分</label>
                      <input 
                        type="number" 
                        value={newTaskPoints}
                        onChange={(e) => setNewTaskPoints(Number(e.target.value))}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">图标</label>
                      <select 
                        value={newTaskIcon} 
                        onChange={(e) => setNewTaskIcon(e.target.value)}
                        className="w-full p-2 border rounded-lg"
                      >
                        {ICONS_MAP.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                      </select>
                    </div>
                  </div>
                  <button 
                    onClick={addNewTask}
                    className="w-full bg-slate-800 text-white py-2 rounded-lg hover:bg-slate-700 transition-colors"
                  >
                    确认添加
                  </button>
                </div>
              </div>

              {/* AI Suggestions */}
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-xl shadow-sm border border-purple-100">
                 <div className="flex items-center justify-between mb-4">
                   <h2 className="text-lg font-bold text-purple-800 flex items-center gap-2">
                     <Sparkles className="w-5 h-5" /> AI 智能推荐
                   </h2>
                   <button onClick={fetchSuggestions} className="text-sm text-purple-600 hover:underline flex items-center">
                     <RefreshCcw className="w-3 h-3 mr-1" /> 刷新
                   </button>
                 </div>
                 
                 {aiSuggestions.length === 0 && (
                   <div className="text-center py-4 text-purple-400 text-sm">
                     点击刷新获取适合孩子的任务灵感
                   </div>
                 )}

                 <div className="grid grid-cols-1 gap-2">
                   {aiSuggestions.map((idea, idx) => (
                     <div key={idx} className="bg-white/80 p-3 rounded-lg flex justify-between items-center">
                       <span className="text-sm font-medium text-gray-700">{idea.title} (+{idea.points})</span>
                       <button 
                         onClick={() => {
                           setNewTaskTitle(idea.title);
                           setNewTaskPoints(idea.points);
                         }}
                         className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded hover:bg-purple-300"
                       >
                         采用
                       </button>
                     </div>
                   ))}
                 </div>
              </div>
            </div>
          </div>
        ) : (
          /* Stats View */
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-bold mb-6">最近打卡历史</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 rounded-tl-lg">时间</th>
                    <th className="p-3">任务</th>
                    <th className="p-3">获得积分</th>
                    <th className="p-3 rounded-tr-lg">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {state.history.slice().reverse().slice(0, 20).map(log => (
                    <tr key={log.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-3 text-gray-500">{new Date(log.timestamp).toLocaleString('zh-CN')}</td>
                      <td className="p-3 font-medium">{log.taskTitle}</td>
                      <td className="p-3 text-green-600">+{log.pointsEarned}</td>
                      <td className="p-3">
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">完成</span>
                      </td>
                    </tr>
                  ))}
                  {state.history.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-gray-400">暂无数据</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  // --- State ---
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {
      points: 0,
      tasks: INITIAL_TASKS,
      rewards: INITIAL_REWARDS,
      history: [],
      userName: '宝贝',
      isParentMode: false
    };
  });

  const [currentTab, setCurrentTab] = useState<'tasks' | 'rewards'>('tasks');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [activeReward, setActiveReward] = useState<Reward | null>(null); // For showing win modal
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // --- Logic ---

  const toggleParentMode = () => {
    if (state.isParentMode) {
      setState(prev => ({ ...prev, isParentMode: false }));
    } else {
      setShowPinModal(true);
      setPinInput('');
    }
  };

  const handlePinSubmit = () => {
    if (pinInput === '8888') { // Hardcoded for demo simple
      setState(prev => ({ ...prev, isParentMode: true }));
      setShowPinModal(false);
    } else {
      alert('密码错误 (默认: 8888)');
    }
  };

  const checkTaskStatus = (task: Task) => {
    const today = new Date().toISOString().split('T')[0];
    const isCompletedToday = task.lastCompletedDate === today;
    return isCompletedToday ? TaskStatus.COMPLETED : TaskStatus.PENDING;
  };

  const handleCompleteTask = async (task: Task) => {
    if (checkTaskStatus(task) === TaskStatus.COMPLETED) return;

    const today = new Date().toISOString().split('T')[0];
    
    // Update state immediately
    setState(prev => {
      const newTasks = prev.tasks.map(t => {
        if (t.id === task.id) {
          return {
            ...t,
            streak: t.streak + 1,
            totalCompleted: t.totalCompleted + 1,
            lastCompletedDate: today
          };
        }
        return t;
      });
      return {
        ...prev,
        points: prev.points + task.points,
        tasks: newTasks,
        history: [...prev.history, {
          id: Date.now().toString(),
          taskId: task.id,
          taskTitle: task.title,
          timestamp: Date.now(),
          status: TaskStatus.COMPLETED,
          pointsEarned: task.points
        }]
      };
    });

    // Trigger AI Encouragement
    setLoadingAi(true);
    const msg = await generateEncouragement(task.title, state.userName, task.streak + 1);
    setAiMessage(msg);
    setLoadingAi(false);
  };

  const handleRedeemReward = (reward: Reward) => {
    if (state.points >= reward.cost) {
      setState(prev => ({
        ...prev,
        points: prev.points - reward.cost
      }));
      setActiveReward(reward);
    } else {
      alert("积分不够哦！");
    }
  };

  const renderChildView = () => {
    const todoTasks = state.tasks.filter(t => t.active && checkTaskStatus(t) !== TaskStatus.COMPLETED);
    const doneTasks = state.tasks.filter(t => t.active && checkTaskStatus(t) === TaskStatus.COMPLETED);

    return (
      <div className="pb-24 max-w-md mx-auto min-h-screen bg-[#FFFBF0]">
        {/* Header */}
        <header className="bg-brand-yellow p-6 rounded-b-[3rem] shadow-lg relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
              <div className="absolute top-2 left-4 w-8 h-8 bg-white rounded-full"></div>
              <div className="absolute bottom-4 right-10 w-12 h-12 bg-white rounded-full"></div>
           </div>
           <div className="flex justify-between items-center relative z-10">
             <div className="flex items-center gap-3">
               <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-brand-orange">
                 <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${state.userName}`} alt="Avatar" className="w-10 h-10" />
               </div>
               <div>
                 <h1 className="text-xl font-cute text-brand-orange">{state.userName}的一天</h1>
                 <div className="flex items-center text-brand-purple font-bold bg-white/50 px-2 py-0.5 rounded-full text-sm mt-1 w-fit">
                   <Star className="w-4 h-4 mr-1 fill-brand-yellow text-brand-yellow" />
                   {state.points} 分
                 </div>
               </div>
             </div>
             <button onClick={toggleParentMode} className="p-2 bg-white/30 rounded-full hover:bg-white/50">
               <Settings className="text-brand-orange w-6 h-6" />
             </button>
           </div>
        </header>

        {/* Navigation Tabs */}
        <div className="flex justify-center gap-4 my-6 px-4">
          <button 
            onClick={() => setCurrentTab('tasks')}
            className={`flex-1 py-3 rounded-2xl font-cute text-lg transition-all transform hover:scale-105 ${currentTab === 'tasks' ? 'bg-brand-blue text-white shadow-md ring-4 ring-brand-blue/20' : 'bg-white text-gray-400'}`}
          >
            ✅ 做任务
          </button>
          <button 
            onClick={() => setCurrentTab('rewards')}
            className={`flex-1 py-3 rounded-2xl font-cute text-lg transition-all transform hover:scale-105 ${currentTab === 'rewards' ? 'bg-brand-pink text-white shadow-md ring-4 ring-brand-pink/20' : 'bg-white text-gray-400'}`}
          >
            🎁 领奖励
          </button>
        </div>

        {/* Content Area */}
        <div className="px-4 space-y-4">
          {currentTab === 'tasks' ? (
            <>
              {/* Time Reminder Banner (Mock Logic) */}
              <div className="bg-orange-100 border-l-4 border-brand-orange p-3 rounded-r-lg mb-4 flex items-center animate-pulse-fast">
                 <Zap className="w-5 h-5 text-brand-orange mr-2" />
                 <span className="text-brand-orange font-cute">如果快到时间了，记得要抓紧哦！</span>
              </div>

              {todoTasks.length > 0 && (
                <div className="space-y-4">
                  <h2 className="font-cute text-xl text-brand-blue ml-2">👇 等你完成</h2>
                  {todoTasks.map(task => (
                    <div key={task.id} className="bg-white p-4 rounded-3xl shadow-sm border-b-4 border-brand-blue/20 flex flex-col">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                           <div className="p-3 bg-blue-50 rounded-2xl text-brand-blue">
                             <IconComponent name={task.icon} className="w-8 h-8" />
                           </div>
                           <div>
                             <h3 className="text-lg font-bold text-gray-700">{task.title}</h3>
                             <div className="flex items-center text-sm text-brand-orange font-bold">
                               <span className="bg-orange-100 px-2 py-0.5 rounded-md">+{task.points}分</span>
                               {task.scheduleTime && <span className="ml-2 text-gray-400">⏰ {task.scheduleTime}</span>}
                             </div>
                           </div>
                        </div>
                        <button 
                          onClick={() => handleCompleteTask(task)}
                          className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center border-4 border-transparent hover:border-brand-green hover:bg-green-50 transition-all group"
                        >
                          <div className="w-8 h-8 rounded-full border-2 border-gray-300 group-hover:bg-brand-green group-hover:border-brand-green"></div>
                        </button>
                      </div>
                      <ProgressBar streak={task.streak} target={task.targetDays} />
                    </div>
                  ))}
                </div>
              )}

              {doneTasks.length > 0 && (
                <div className="space-y-4 mt-8 opacity-75">
                  <h2 className="font-cute text-xl text-brand-green ml-2">✨ 已完成</h2>
                  {doneTasks.map(task => (
                    <div key={task.id} className="bg-green-50 p-4 rounded-3xl border border-green-100 flex items-center justify-between">
                       <div className="flex items-center gap-4 grayscale-[0.3]">
                           <div className="p-3 bg-white rounded-2xl text-brand-green">
                             <IconComponent name={task.icon} className="w-6 h-6" />
                           </div>
                           <div>
                             <h3 className="text-lg font-bold text-gray-600 line-through decoration-brand-green">{task.title}</h3>
                           </div>
                       </div>
                       <CheckCircle className="w-8 h-8 text-brand-green" />
                    </div>
                  ))}
                </div>
              )}

              {todoTasks.length === 0 && doneTasks.length === 0 && (
                 <div className="text-center py-10 text-gray-400 font-cute">今天还没有任务哦~</div>
              )}
            </>
          ) : (
            <div className="space-y-8">
               {/* Wheel Section */}
               <div className="bg-white p-6 rounded-3xl shadow-md border-b-4 border-brand-purple/20 text-center">
                 <h2 className="font-cute text-2xl text-brand-purple mb-4">🎡 幸运大转盘</h2>
                 <div className="text-sm text-gray-500 mb-6">每次抽奖消耗 20 积分</div>
                 <RewardWheel 
                   rewards={state.rewards} 
                   onWin={(r) => {
                     handleRedeemReward(r);
                   }} 
                   cost={20}
                   currentPoints={state.points}
                 />
               </div>

               {/* Fixed Rewards */}
               <div>
                 <h2 className="font-cute text-xl text-brand-pink ml-2 mb-4">💖 兑换心愿</h2>
                 <div className="grid grid-cols-1 gap-4">
                   {state.rewards.filter(r => !r.isRandom).map(reward => (
                     <div key={reward.id} className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className="p-3 bg-pink-50 rounded-xl text-brand-pink">
                             {reward.icon ? <IconComponent name={reward.icon} className="w-6 h-6" /> : <Gift className="w-6 h-6" />}
                           </div>
                           <div className="font-bold text-gray-700">{reward.name}</div>
                        </div>
                        <button 
                          onClick={() => handleRedeemReward(reward)}
                          disabled={state.points < reward.cost}
                          className={`px-4 py-2 rounded-xl font-cute text-sm ${state.points >= reward.cost ? 'bg-brand-pink text-white shadow-lg hover:scale-105 active:scale-95' : 'bg-gray-200 text-gray-400'}`}
                        >
                          {reward.cost} 分 兑换
                        </button>
                     </div>
                   ))}
                 </div>
               </div>
            </div>
          )}
        </div>

        {/* AI Success Modal */}
        {(aiMessage || loadingAi) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
             <div className="bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-yellow via-brand-pink to-brand-blue"></div>
                
                {loadingAi ? (
                  <div className="py-10">
                    <div className="w-16 h-16 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="font-cute text-lg text-brand-blue">星星助手正在赶来...</p>
                  </div>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
                       <Star className="w-12 h-12 text-brand-yellow fill-current" />
                    </div>
                    <h3 className="text-2xl font-cute text-brand-orange mb-2">太棒啦！</h3>
                    <p className="text-gray-600 mb-6 text-lg font-body leading-relaxed px-2">"{aiMessage}"</p>
                    <button 
                      onClick={() => setAiMessage(null)}
                      className="w-full py-3 bg-brand-green text-white rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-transform"
                    >
                      收下鼓励
                    </button>
                  </>
                )}
             </div>
          </div>
        )}

        {/* Reward Won Modal */}
        {activeReward && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
             <div className="bg-white w-full max-w-sm rounded-3xl p-8 text-center relative animate-bounce-slow">
                <Trophy className="w-24 h-24 text-brand-yellow mx-auto mb-4 drop-shadow-md" />
                <h2 className="text-3xl font-cute text-brand-pink mb-2">恭喜获得!</h2>
                <div className="text-2xl font-bold text-gray-800 mb-8 border-2 border-dashed border-brand-yellow p-4 rounded-xl bg-yellow-50">
                  {activeReward.name}
                </div>
                <button 
                  onClick={() => setActiveReward(null)}
                  className="px-8 py-3 bg-brand-blue text-white rounded-full font-bold text-lg shadow-xl"
                >
                  开心收下
                </button>
             </div>
          </div>
        )}
      </div>
    );
  };

  // --- Pin Modal ---
  const PinModal = () => (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center backdrop-blur-sm">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-80">
        <div className="flex justify-center mb-4 text-slate-700">
          <Lock className="w-10 h-10" />
        </div>
        <h3 className="text-center text-xl font-bold mb-4 text-gray-800">家长验证</h3>
        <input 
          type="password" 
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value)}
          maxLength={4}
          className="w-full text-center text-2xl tracking-widest p-3 border rounded-lg mb-4 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none"
          placeholder="8888"
        />
        <div className="flex gap-2">
          <button onClick={() => setShowPinModal(false)} className="flex-1 py-2 text-gray-500 hover:bg-gray-100 rounded-lg">取消</button>
          <button onClick={handlePinSubmit} className="flex-1 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700">确认</button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {state.isParentMode ? (
        <ParentView state={state} setState={setState} toggleParentMode={toggleParentMode} />
      ) : (
        renderChildView()
      )}
      {showPinModal && <PinModal />}
    </>
  );
}