import { useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:5000/api/tasks";

const emptyForm = {
  title: "",
  description: "",
  date: "",
  startTime: "09:00",
  endTime: "10:00",
  priority: "Medium",
};

function dateKey(value) {
  const date = new Date(value);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getWeekStart(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay();
  date.setDate(date.getDate() + (day === 0 ? -6 : 1 - day));
  return date;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
  });
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Icon({ name, size = 18 }) {
  const paths = {
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    back: (
      <>
        <path d="M19 12H5" stroke="black" strokeWidth="2" />
        <path d="M12 19L5 12L12 5" stroke="black" strokeWidth="2" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="16" rx="2" />
        <path d="M7.5 3v4M16.5 3v4M3.5 9h17" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    bell: (
      <>
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    trash: (
      <>
        <path d="M3 6H5H21" stroke="#C0C0C0" strokeWidth="2" />
        <path
          d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6"
          stroke="#C0C0C0"
          strokeWidth="2"
        />
        <path d="M10 11V17" stroke="#C0C0C0" strokeWidth="2" />
        <path d="M14 11V17" stroke="#C0C0C0" strokeWidth="2" />
      </>
    ),
    edit: (
      <>
        <path
          d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
          stroke="#C0C0C0"
          strokeWidth="2"
        />
        <path
          d="M18.5 2.49998C18.8978 2.10216 19.4374 1.87866 20 1.87866C20.5626 1.87866 21.1022 2.10216 21.5 2.49998C21.8978 2.89781 22.1213 3.43737 22.1213 3.99998C22.1213 4.56259 21.8978 5.10216 21.5 5.49998L12 15L8 16L9 12L18.5 2.49998Z"
          stroke="#C0C0C0"
          strokeWidth="2"
        />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function App() {
  const [screen, setScreen] = useState("onboarding");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError("Backend connection failed. Check your server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Search tasks
  const filteredTasks = useMemo(() => {
    const value = search.toLowerCase().trim();

    return tasks.filter((task) =>
      `${task.title} ${task.description || ""}`
        .toLowerCase()
        .includes(value)
    );
  }, [tasks, search]);

  // Selected week dates
  const weekDays = useMemo(() => {
    const start = getWeekStart(selectedDate);

    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  }, [selectedDate]);

  // Weekly task statistics
  const selectedWeekStart = getWeekStart(selectedDate);
  const selectedWeekEnd = new Date(selectedWeekStart);
  selectedWeekEnd.setDate(selectedWeekEnd.getDate() + 7);

  const weeklyTasks = tasks.filter((task) => {
    const date = new Date(task.dateTime);
    return date >= selectedWeekStart && date < selectedWeekEnd;
  });

  const completed = weeklyTasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = weeklyTasks.length - completed;

  const progress = weeklyTasks.length
    ? Math.round((completed / weeklyTasks.length) * 100)
    : 0;

  // Tasks for selected day
  const todayTasks = filteredTasks
    .filter((task) => dateKey(task.dateTime) === dateKey(selectedDate))
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

  // Open create form
  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      date: dateKey(selectedDate),
    });
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (task) => {
    const date = new Date(task.dateTime);

    setEditingId(task._id);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      date: dateKey(date),
      startTime: `${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes()
      ).padStart(2, "0")}`,
      endTime: task.endTime || "10:00",
      priority: task.priority || "Medium",
    });

    setShowForm(true);
  };

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("Please enter task title");
      return;
    }

    if (!formData.date || !formData.startTime) {
      alert("Please select date and start time");
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingId);
      const dateTime = new Date(
        `${formData.date}T${formData.startTime}`
      ).toISOString();

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: formData.title.trim(),
            description: formData.description,
            dateTime,
            endTime: formData.endTime,
            priority: formData.priority,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save task");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);

      await fetchTasks();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Change task status
  const toggleTask = async (task) => {
    try {
      const newStatus =
        task.status === "Completed" ? "In Progress" : "Completed";

      const response = await fetch(
        `${API_URL}/${task._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update status");
      }

      const updatedTask = await response.json();

      setTasks((prev) =>
        prev.map((item) =>
          item._id === task._id ? updatedTask : item
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete task");
      }

      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const priorityColor = {
    High: "bg-red-100 text-red-600",
    Medium: "bg-yellow-100 text-yellow-700",
    Low: "bg-green-100 text-green-700",
  };

  // Task row used on Home and Task List
  const TaskRow = ({ task, compact = false }) => (
    <div className="flex min-h-[39px] items-center gap-2 border-b border-slate-100 py-2">
      <button
        type="button"
        onClick={() => toggleTask(task)}
        className={`grid h-[16px] w-[16px] shrink-0 place-items-center border ${task.status === "Completed"
            ? "border-[#4965ed] bg-[#4965ed] text-white"
            : "border-[#91a5ff] bg-white text-[#4965ed]"
          }`}
        aria-label="Toggle task status"
      >
        {task.status === "Completed" && <Icon name="check" size={12} />}
      </button>

      <button
        type="button"
        onClick={() => toggleTask(task)}
        className="min-w-0 flex-1 text-left"
      >
        <span
          className={`block truncate text-[14px] font-medium ${task.status === "Completed"
              ? "text-slate-400 line-through"
              : "text-slate-800"
            }`}
        >
          {task.title}
        </span>

        {!compact && (
          <span className="mt-1 block text-[9px] text-slate-400">
            {formatDate(task.dateTime)} · {formatTime(task.dateTime)}
          </span>
        )}
      </button>

      {!compact && (
        <span
          className={`rounded-full px-2 py-1 text-[9px] ${priorityColor[task.priority] || "bg-slate-100 text-slate-600"
            }`}
        >
          {task.priority}
        </span>
      )}

      <button
        type="button"
        onClick={() => deleteTask(task._id)}
        className="p-1 text-slate-300 hover:text-red-500"
        title="Delete task"
      >
        <Icon name="trash" size={24} />
      </button>

      <button
        type="button"
        onClick={() => openEditForm(task)}
        className="p-1 text-slate-300 hover:text-[#4965ed]"
        title="Edit task"
      >
        <Icon name="edit" size={24} />
      </button>
    </div>
  );

  // ---------------- ONBOARDING ----------------
  if (screen === "onboarding") {
    return (
      <div className="min-h-screen bg-[#e8e8e8] sm:flex sm:items-center sm:justify-center sm:p-6">
        <main className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col bg-white shadow-xl sm:min-h-[650px]">

          <section className="relative h-[65vh] min-h-[390px] overflow-hidden bg-[#4566EC]">

            {/* Top right circle */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 70 42"
              fill="none"
              className="absolute -right-5 -top 0 h-[42px] w-[70px]"
            >
              <path
                d="M88 -2C88 22.3005 68.3005 42 44 42C19.6995 42 0 22.3005 0 -2C0 -26.3005 19.6995 -46 44 -46C68.3005 -46 88 -26.3005 88 -2ZM18.8175 -2C18.8175 11.9079 30.0921 23.1825 44 23.1825C57.9079 23.1825 69.1825 11.9079 69.1825 -2C69.1825 -15.9079 57.9079 -27.1825 44 -27.1825C30.0921 -27.1825 18.8175 -15.9079 18.8175 -2Z"
                fill="#5677FF"
              />
            </svg>

            {/* Left zigzag */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 147 190"
              fill="none"
              className="absolute left-0 top-[29px] h-[160px] w-[100px] opacity-60"
            >
              <path
                d="M97.3595 80.0194L120.545 57.9645L116.41 53.6172L97.5715 71.5368L79.3073 52.336L57.5706 73.0125L41.3741 55.9854L19.6374 76.6619L3.09619 59.2725L-19.0028 80.2935L-14.8675 84.6409L2.88414 67.7551L19.4253 85.1445L41.162 64.468L57.3586 81.4951L79.0953 60.8187L97.3595 80.0194ZM97.6422 97.0024L120.828 74.9475L116.693 70.6001L97.8543 88.5197L79.5901 69.319L57.8534 89.9954L41.6568 72.9683L19.9201 93.6448L3.37897 76.2554L-18.72 97.2765L-14.5847 101.624L3.16692 84.7381L19.7081 102.127L41.4448 81.451L57.6413 98.4781L79.378 77.8016L97.6422 97.0024ZM121.111 91.9304L97.925 113.985L79.6608 94.7845L57.9241 115.461L41.7276 98.4339L19.9909 119.11L3.44971 101.721L-14.3019 118.607L-18.4372 114.259L3.66176 93.2384L20.2029 110.628L41.9396 89.9513L58.1362 106.978L79.8729 86.3019L98.1371 105.503L116.976 87.5831L121.111 91.9304ZM98.2078 130.968L121.394 108.913L117.258 104.566L98.4199 122.486L80.1557 103.285L58.419 123.961L42.2224 106.934L20.4857 127.611L3.94454 110.221L-18.1544 131.242L-14.0192 135.59L3.73249 118.704L20.2737 136.093L42.0104 115.417L58.2069 132.444L79.9436 111.767L98.2078 130.968Z"
                fill="#7894ff"
                fillRule="evenodd"
                clipRule="evenodd"
              />
            </svg>

            {/* Bottom right zigzag */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 147 190"
              fill="none"
              className="absolute -right-2 bottom-[-8px] h-[160px] w-[100px] opacity-60"
            >
              <path
                d="M97.3595 80.0194L120.545 57.9645L116.41 53.6172L97.5715 71.5368L79.3073 52.336L57.5706 73.0125L41.3741 55.9854L19.6374 76.6619L3.09619 59.2725L-19.0028 80.2935L-14.8675 84.6409L2.88414 67.7551L19.4253 85.1445L41.162 64.468L57.3586 81.4951L79.0953 60.8187L97.3595 80.0194ZM97.6422 97.0024L120.828 74.9475L116.693 70.6001L97.8543 88.5197L79.5901 69.319L57.8534 89.9954L41.6568 72.9683L19.9201 93.6448L3.37897 76.2554L-18.72 97.2765L-14.5847 101.624L3.16692 84.7381L19.7081 102.127L41.4448 81.451L57.6413 98.4781L79.378 77.8016L97.6422 97.0024ZM121.111 91.9304L97.925 113.985L79.6608 94.7845L57.9241 115.461L41.7276 98.4339L19.9909 119.11L3.44971 101.721L-14.3019 118.607L-18.4372 114.259L3.66176 93.2384L20.2029 110.628L41.9396 89.9513L58.1362 106.978L79.8729 86.3019L98.1371 105.503L116.976 87.5831L121.111 91.9304ZM98.2078 130.968L121.394 108.913L117.258 104.566L98.4199 122.486L80.1557 103.285L58.419 123.961L42.2224 106.934L20.4857 127.611L3.94454 110.221L-18.1544 131.242L-14.0192 135.59L3.73249 118.704L20.2737 136.093L42.0104 115.417L58.2069 132.444L79.9436 111.767L98.2078 130.968Z"
                fill="#7894ff"
                fillRule="evenodd"
                clipRule="evenodd"
              />
            </svg>

          </section>

          <section className="flex flex-1 flex-col px-6 pb-8 pt-6">
            <h1 className="text-[24px] font-bold tracking-tight text-slate-900">
              Manage What To Do
            </h1>

            <p className="mt-4 mb-4 max-w-[260px] text-[12px] leading-5 text-[#717171]">
              The best way to manage what you have to do, don't forget your
              plans.
            </p>

            <button
              onClick={() => setScreen("home")}
              className="mt-auto h-12 w-full bg-[#4566EC] text-[16px] font-semibold text-white hover:bg-[#354fd0]"
            >
              Get Started
            </button>
          </section>
        </main>
      </div>
    );
  }

  // ---------------- MAIN APP ----------------
  return (
    <div className="min-h-screen bg-[#e8e8e8] sm:flex sm:justify-center sm:py-6">
      <main className="relative mx-auto min-h-screen w-full max-w-[390px] overflow-hidden bg-white px-6 pb-24 pt-9 shadow-xl sm:min-h-[650px]">
        {/* ---------------- HOME SCREEN ---------------- */}
        {screen === "home" && (
          <>

            {/* Search */}
            <div className="flex h-12 items-center gap-2  border border-[#E6E6E6] px-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for a task"
                className="min-w-0 flex-1 bg-transparent text-[12px] placeholder:text-[#00000099] outline-none" />
              <Icon name="search" size={18} />
            </div>

            {/* Week date selector */}
            <section className="mt-3 grid grid-cols-7 gap-1">
              {weekDays.map((day) => {
                const active =
                  dateKey(day) === dateKey(selectedDate);

                return (
                  <button
                    key={dateKey(day)}
                    onClick={() => setSelectedDate(day)}
                    className={`flex flex-col items-center gap-1 rounded-sm py-2 text-[10px] ${active
                        ? "bg-[#4965ed] text-white"
                        : "text-slate-400"
                      }`}
                  >
                    <span className={active ? "text-white" : "text-[#C0C0C0]"}>
                      {day.toLocaleDateString("en-US", {
                        weekday: "short",
                      })}
                    </span>
                    <strong
                      className={`text-[11px] ${active ? "text-white" : "font-medium text-[#C0C0C0]"
                        }`}
                    >
                      {day.getDate()}
                    </strong>
                  </button>
                );
              })}
            </section>

            {/* Completed and pending cards */}
            <section className="mt-7.5 grid grid-cols-2 gap-3">
              <div className="flex min-h-[70px] gap-2 bg-[#EFF2FF] p-4.5">
                <div className="grid h-6 w-6 shrink-0 place-items-center border border-[#c1caff] bg-[#99ADFF]">
                  <div className="grid h-4 w-4 place-items-center rounded-[3px] border-2 border-[#1C3082] text-[#1C3082]">
                    <Icon name="check" size={12} />
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-[#090E23]">                    Task Completed
                  </p>
                  <div className="mt-2 flex items-baseline gap-1">
                    <strong className="text-[22px] leading-5 text-slate-900">
                      {String(completed).padStart(2, "0")}
                    </strong>
                    <span className="text-[10px] text-slate-500">
                      This Week
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex min-h-[70px] gap-2 bg-[#ffebec] p-4.5">
                <div className="grid h-6 w-6 shrink-0 place-items-center border border-[#f4c2c5] bg-[#FFB1B5]">
                  <div className="grid h-4 w-4 place-items-center rounded-[3px] border-2 border-[#B92B35] text-[#B92B35]">
                    <Icon name="close" size={12} />
                  </div>
                </div>

                <div>
                  <p className="text-[11px] text-[#090E23]">
                    Task Pending
                  </p>
                  <div className="mt-2 flex items-baseline gap-1">
                    <strong className="text-[22px] leading-5 text-slate-900">
                      {String(pending).padStart(2, "0")}
                    </strong>
                    <span className="text-[10px] text-slate-500">
                      This Week
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Weekly progress */}
            <section className="mt-7.5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-slate-900">
                  Weekly Progress
                </h2>
                <span className="text-[14px] font-semibold text-[#4965ed]">
                  {progress}%
                </span>
              </div>

              <div className="h-[24px] w-full overflow-hidden bg-[#253C98]">
                <div
                  className="h-full bg-[#263e9e] transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </section>

            {/* Today's tasks */}
            <section className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-slate-900">
                  Tasks Today
                </h2>

                <button
                  onClick={() => {
                    setSearch("");
                    setScreen("list");
                  }}
                  className="text-[14px] font-semibold text-[#4566EC]"
                >
                  View All
                </button>
              </div>

              {loading ? (
                <p className="py-7 text-center text-[11px] text-slate-400">
                  Loading tasks...
                </p>
              ) : error ? (
                <div className="py-5 text-center text-[10px] text-red-500">
                  {error}
                  <button
                    onClick={fetchTasks}
                    className="ml-2 text-[#4965ed] underline"
                  >
                    Retry
                  </button>
                </div>
              ) : todayTasks.length === 0 ? (
                <p className="py-7 text-center text-[10px] text-slate-400">
                  No tasks for this day
                </p>
              ) : (
                todayTasks.map((task) => (
                  <TaskRow key={task._id} task={task} compact />
                ))
              )}
            </section>

            {/* Floating add button */}
            <button
              onClick={openAddForm}
              className="fixed bottom-7 left-1/2 grid h-[54px] w-[54px] -translate-x-1/2 place-items-center rounded-full bg-[#4965ed] text-white shadow-lg shadow-blue-200 hover:bg-[#354fd0] sm:absolute"
              aria-label="Add new task"
            >
              <Icon name="plus" size={25} />
            </button>
          </>
        )}

        {/* ---------------- TASK LIST SCREEN ---------------- */}
        {screen === "list" && (
          <>
            <header className="mb-5 flex h-7 items-center gap-3">
              <button
                onClick={() => setScreen("home")}
                className="text-slate-800"
                aria-label="Go back"
              >
                <Icon name="back" size={19} />
              </button>


            </header>

            {/* Search */}
            <div className="mb-3 flex h-9 items-center gap-2 border border-[#E6E6E6] px-3">
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Finish"
                className="min-w-0 flex-1 bg-transparent text-[12px] outline-none"
              />
              <Icon name="search" size={24} />
            </div>

            {/* Simple task list like Figma Frame 9 */}
            {loading ? (
              <p className="py-8 text-center text-[11px] text-slate-400">
                Loading tasks...
              </p>
            ) : error ? (
              <p className="py-8 text-center text-[11px] text-red-500">
                {error}
              </p>
            ) : filteredTasks.length === 0 ? (
              <p className="py-8 text-center text-[11px] text-slate-400">
                No tasks found
              </p>
            ) : (
              <section>
                {filteredTasks
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(a.dateTime) - new Date(b.dateTime)
                  )
                  .map((task) => (
                    <div
                      key={task._id}
                      className="flex min-h-[39px] items-center gap-2 border-b border-slate-100"
                    >
                      <button
                        onClick={() => toggleTask(task)}
                        className={`grid h-[20px] w-[20px] shrink-0 place-items-center border ${task.status === "Completed"
                            ? "border-[#4566EC] bg-white text-[#4566EC]"
                            : "border-[#4566EC] bg-white text-[#4566EC]"
                          }`}
                        aria-label="Toggle task"
                      >
                        {task.status === "Completed" && (
                          <Icon name="check" size={12} />
                        )}
                      </button>

                      <button
                        onClick={() => toggleTask(task)}
                        className={`flex-1 truncate py-2 text-left text-[14px] font-bold ${task.status === "Completed"
                            ? "text-slate-400 line-through"
                            : "text-slate-800"
                          }`}
                      >
                        {task.title}
                      </button>




                    </div>
                  ))}
              </section>
            )}


          </>
        )}

        {/* ---------------- ADD / EDIT TASK BOTTOM SHEET ---------------- */}
        {showForm && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 sm:items-center sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowForm(false);
            }}
          >
            <section className="max-h-[80vh] w-full max-w-[390px] overflow-y-auto rounded-t-xl bg-white px-5 pb-6 pt-4 shadow-2xl sm:rounded-xl">
              <header className="mb-4 flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-slate-500">
                  {editingId ? "Edit Task" : "Add New Task"}
                </h2>

                <button
                  onClick={() => setShowForm(false)}
                  className="text-slate-500"
                  aria-label="Close form"
                >
                  <Icon name="close" size={17} />
                </button>
              </header>

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Task title */}
                <label className="block text-[12px] text-[#717171]">
                  Task Title
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: e.target.value,
                      })
                    }
                    placeholder="Doing Homework"
                    className="mt-1.5 h-9 w-full border border-slate-200 px-2.5 text-[14px] text-[#090E23] outline-none focus:border-[#EAEAEA]" />
                </label>

                {/* Start and End time */}
                <div>
                  <p className="mb-1.5 text-[12px] text-[#717171]">Set Time</p>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="relative flex h-9 cursor-pointer items-center gap-2 border border-slate-200 px-2">
                      <svg
                        className="h-[18px] w-[18px] shrink-0 text-[#1E1E2D]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>

                      {!formData.startTime && (
                        <span className="pointer-events-none text-[14px] text-[#1E1E2D]">
                          Start
                        </span>
                      )}

                      <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            startTime: e.target.value,
                          })
                        }
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        className={`w-full min-w-0 bg-transparent text-[14px] outline-none [&::-webkit-calendar-picker-indicator]:hidden ${!formData.startTime ? "sr-only" : ""
                          }`}
                      />
                    </label>

                    <label className="relative flex h-9 cursor-pointer items-center gap-2 border border-slate-200 px-2">
                      <svg
                        className="h-[18px] w-[18px] shrink-0 text-[#1E1E2D]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>

                      {!formData.endTime && (
                        <span className="pointer-events-none text-[14px] text-[#1E1E2D]">
                          Ends
                        </span>
                      )}

                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            endTime: e.target.value,
                          })
                        }
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        className={`w-full min-w-0 bg-transparent text-[14px] outline-none [&::-webkit-calendar-picker-indicator]:hidden ${!formData.endTime ? "sr-only" : ""
                          }`}
                      />
                    </label>
                  </div>
                </div>

                {/* Date */}
                <label className="block text-[12px] text-[#717171]">
                  Set Date

                  <span className="mt-1.5 relative flex h-9 items-center gap-2 border border-[#EAEAEA] px-2.5">
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          date: e.target.value,
                        })
                      }
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />

                    <span className="pointer-events-none text-[14px] text-[#090E23]">
                      {formData.date
                        ? `${new Date(`${formData.date}T00:00:00`).toLocaleDateString(
                          "en-US",
                          { weekday: "long" }
                        )} ${new Date(`${formData.date}T00:00:00`).getDate()}, ${new Date(
                          `${formData.date}T00:00:00`
                        ).toLocaleDateString("en-US", { month: "long" })}`
                        : "Select Date"}
                    </span>

                    <span className="pointer-events-none ml-auto text-[#717171]">
                      <Icon name="calendar" size={16} />
                    </span>
                  </span>
                </label>
                {/* Priority */}


                {/* Description */}
                <label className="block text-[12px] text-[#717171]">
                  Description
                  <textarea
                    rows="3"
                    maxLength={500}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                    placeholder="Add Description"
                    className="mt-1.5 w-full resize-none border border-slate-200 px-2.5 py-2 text-[14px] text-[#090E23] outline-none focus:border-[#EAEAEA]" />
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 w-full bg-[#4965ed] text-[16px] font-semibold text-white hover:bg-[#4566EC] disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Task"
                      : "Create task"}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;