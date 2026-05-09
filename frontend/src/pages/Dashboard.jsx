import { useState, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import { 
    Plus, 
    RefreshCcw, 
    LogOut, 
    History, 
    Cpu,
    CheckCircle2,
    Clock,
    AlertCircle,
    Play
} from "lucide-react";

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [formData, setFormData] = useState({ type: "uppercase", inputText: "" });

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const response = await api.get("/tasks");
            setTasks(response.data.data.tasks);
        } catch (error) {
            console.error("Task fetch error:", error);
            toast.error("Failed to fetch tasks. Check console for details.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
        const interval = setInterval(fetchTasks, 5000); // Poll every 5s
        return () => clearInterval(interval);
    }, []);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await api.post("/tasks", formData);
            toast.success("Task queued successfully!");
            setFormData({ ...formData, inputText: "" });
            fetchTasks();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create task");
        } finally {
            setCreating(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "success":
                return <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-100"><CheckCircle2 size={12}/> Success</span>;
            case "running":
                return <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full text-xs font-medium border border-blue-100 animate-pulse"><Play size={12}/> Running</span>;
            case "failed":
                return <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full text-xs font-medium border border-red-100"><AlertCircle size={12}/> Failed</span>;
            default:
                return <span className="flex items-center gap-1 text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-100"><Clock size={12}/> Pending</span>;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="bg-primary-600 p-2 rounded-lg">
                            <Cpu className="text-white w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold text-slate-800">AI Task Platform</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold text-slate-900">{user?.username}</p>
                            <p className="text-xs text-slate-500">{user?.email}</p>
                        </div>
                        <button onClick={logout} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Create Task Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
                            <div className="flex items-center gap-2 mb-6 text-slate-800 font-bold text-lg">
                                <Plus className="text-primary-600" />
                                <h2>New Task</h2>
                            </div>
                            <form onSubmit={handleCreateTask} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Task Type</label>
                                    <select 
                                        className="input-field cursor-pointer"
                                        value={formData.type}
                                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                                    >
                                        <option value="uppercase">Uppercase</option>
                                        <option value="lowercase">Lowercase</option>
                                        <option value="reverse">Reverse Text</option>
                                        <option value="word_count">Word Count</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Input Text</label>
                                    <textarea 
                                        className="input-field min-h-[120px] resize-none"
                                        placeholder="Enter your text here..."
                                        value={formData.inputText}
                                        onChange={(e) => setFormData({...formData, inputText: e.target.value})}
                                        required
                                    />
                                </div>
                                <button type="submit" disabled={creating} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                                    {creating ? <RefreshCcw className="animate-spin" size={18} /> : "Process Task"}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Task History */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                                <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
                                    <History className="text-primary-600" />
                                    <h2>Task History</h2>
                                </div>
                                <button onClick={fetchTasks} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all">
                                    <RefreshCcw size={18} className={loading ? "animate-spin" : ""} />
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Input</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Result</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {tasks.length === 0 && !loading ? (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                                                    No tasks found. Create one to get started!
                                                </td>
                                            </tr>
                                        ) : (
                                            tasks.map((task) => (
                                                <tr key={task._id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <span className="text-sm font-medium text-slate-900 capitalize">{task.type.replace('_', ' ')}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="text-sm text-slate-600 max-w-[200px] truncate">{task.inputText}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(task.status)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {task.outputText !== null ? (
                                                            <span className="text-sm font-mono bg-slate-100 text-slate-700 px-2 py-1 rounded">
                                                                {task.outputText}
                                                            </span>
                                                        ) : (
                                                            <span className="text-sm text-slate-400 italic">Processing...</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
