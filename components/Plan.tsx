
import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  Circle,
  CircleAlert,
  CircleDotDashed,
  CircleX,
} from "lucide-react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";

// Type definitions
export interface Subtask {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "in-progress" | "completed" | "failed" | "need-help";
  priority?: string;
  tools?: string[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "in-progress" | "completed" | "failed" | "need-help";
  priority?: string;
  level?: number;
  dependencies?: string[];
  subtasks?: Subtask[];
}

interface PlanProps {
  tasks: Task[];
}

export default function Plan({ tasks }: PlanProps) {
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);
  const [expandedSubtasks, setExpandedSubtasks] = useState<{
    [key: string]: boolean;
  }>({});

  // Automatically expand running tasks
  useEffect(() => {
    const runningTask = tasks.find((t) => t.status === "in-progress");
    if (runningTask && !expandedTasks.includes(runningTask.id)) {
      setExpandedTasks((prev) => [...prev, runningTask.id]);
    }
  }, [tasks]);

  const prefersReducedMotion = false; // Simplified for this environment

  // Toggle task expansion
  const toggleTaskExpansion = (taskId: string) => {
    setExpandedTasks((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId],
    );
  };

  // Toggle subtask expansion
  const toggleSubtaskExpansion = (taskId: string, subtaskId: string) => {
    const key = `${taskId}-${subtaskId}`;
    setExpandedSubtasks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Animation variants with reduced motion support
  const taskVariants = {
    hidden: { 
      opacity: 0, 
      y: prefersReducedMotion ? 0 : -5 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        type: prefersReducedMotion ? "tween" : "spring", 
        stiffness: 500, 
        damping: 30,
        duration: prefersReducedMotion ? 0.2 : undefined
      }
    },
  };

  const subtaskListVariants = {
    hidden: { 
      opacity: 0, 
      height: 0,
      overflow: "hidden" 
    },
    visible: { 
      height: "auto", 
      opacity: 1,
      overflow: "visible",
      transition: { 
        duration: 0.25, 
        staggerChildren: prefersReducedMotion ? 0 : 0.05,
        when: "beforeChildren",
        ease: [0.2, 0.65, 0.3, 0.9]
      }
    },
    exit: {
      height: 0,
      opacity: 0,
      overflow: "hidden",
      transition: { 
        duration: 0.2,
        ease: [0.2, 0.65, 0.3, 0.9]
      }
    }
  };

  const subtaskVariants = {
    hidden: { 
      opacity: 0, 
      x: prefersReducedMotion ? 0 : -10 
    },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { 
        type: prefersReducedMotion ? "tween" : "spring", 
        stiffness: 500, 
        damping: 25,
        duration: prefersReducedMotion ? 0.2 : undefined
      }
    },
    exit: {
      opacity: 0,
      x: prefersReducedMotion ? 0 : -10,
      transition: { duration: 0.15 }
    }
  };

  const subtaskDetailsVariants = {
    hidden: { 
      opacity: 0, 
      height: 0,
      overflow: "hidden"
    },
    visible: { 
      opacity: 1, 
      height: "auto",
      overflow: "visible",
      transition: { 
        duration: 0.25,
        ease: [0.2, 0.65, 0.3, 0.9]
      }
    }
  };

  const statusBadgeVariants = {
    initial: { scale: 1 },
    animate: { 
      scale: prefersReducedMotion ? 1 : [1, 1.05, 1],
      transition: { 
        duration: 0.35,
        ease: [0.34, 1.56, 0.64, 1]
      }
    }
  };

  return (
    <div className="text-white/90 w-full max-w-xl my-2">
      <motion.div 
        className="bg-transparent overflow-hidden" // Removed border and shadow as requested
        initial={{ opacity: 0, y: 10 }}
        animate={{ 
          opacity: 1, 
          y: 0,
          transition: {
            duration: 0.3,
            ease: [0.2, 0.65, 0.3, 0.9]
          }
        }}
      >
        <LayoutGroup>
          <div className="py-2 overflow-hidden">
            <ul className="space-y-1 overflow-hidden">
              {tasks.map((task, index) => {
                const isExpanded = expandedTasks.includes(task.id);
                const isCompleted = task.status === "completed";
                const hasSubtasks = task.subtasks && task.subtasks.length > 0;

                return (
                  <motion.li
                    key={task.id}
                    className={` ${index !== 0 ? "mt-2" : ""} `}
                    initial="hidden"
                    animate="visible"
                    variants={taskVariants}
                    layout
                  >
                    {/* Task row */}
                    <motion.div 
                      className="group flex items-center px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] transition-colors cursor-pointer"
                      onClick={() => hasSubtasks && toggleTaskExpansion(task.id)}
                    >
                      <div className="mr-3 flex-shrink-0">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={task.status}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.2 }}
                          >
                            {task.status === "completed" ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            ) : task.status === "in-progress" ? (
                              <CircleDotDashed className="h-5 w-5 text-blue-400 animate-spin" />
                            ) : task.status === "need-help" ? (
                              <CircleAlert className="h-5 w-5 text-amber-500" />
                            ) : task.status === "failed" ? (
                              <CircleX className="h-5 w-5 text-red-500" />
                            ) : (
                              <Circle className="text-neutral-600 h-5 w-5" />
                            )}
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      <div className="flex min-w-0 flex-grow items-center justify-between">
                        <div className="mr-2 flex-1 truncate">
                          <span
                            className={`text-sm font-medium ${isCompleted ? "text-neutral-500" : "text-neutral-200"}`}
                          >
                            {task.title}
                          </span>
                        </div>

                        <div className="flex flex-shrink-0 items-center space-x-2 text-xs">
                           <motion.span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                              task.status === "completed"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : task.status === "in-progress"
                                  ? "bg-blue-500/10 text-blue-400"
                                  : task.status === "failed"
                                      ? "bg-red-500/10 text-red-400"
                                      : "bg-neutral-500/10 text-neutral-400"
                            }`}
                            variants={statusBadgeVariants}
                            initial="initial"
                            animate="animate"
                            key={task.status}
                          >
                            {task.status === 'in-progress' ? 'Processando' : task.status === 'completed' ? 'Feito' : task.status === 'pending' ? 'Aguardando' : task.status}
                          </motion.span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Subtasks - staggered */}
                    <AnimatePresence>
                      {isExpanded && hasSubtasks && (
                        <motion.div 
                          className="relative overflow-hidden"
                          variants={subtaskListVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          {/* Vertical connecting line */}
                          <div className="absolute top-0 bottom-0 left-[21px] border-l border-dashed border-neutral-800" />
                          <ul className="mt-1 ml-5 pl-4 space-y-1">
                            {task.subtasks!.map((subtask) => {
                              const subtaskKey = `${task.id}-${subtask.id}`;
                              const isSubtaskExpanded = expandedSubtasks[subtaskKey];

                              return (
                                <motion.li
                                  key={subtask.id}
                                  className="group flex flex-col py-1"
                                  variants={subtaskVariants}
                                >
                                  <div 
                                    className="flex flex-1 items-center rounded-md p-1.5 hover:bg-white/[0.03] transition-colors cursor-pointer"
                                    onClick={() => subtask.description && toggleSubtaskExpansion(task.id, subtask.id)}
                                  >
                                    <div className="mr-3 flex-shrink-0">
                                      {subtask.status === "completed" ? (
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500/70" />
                                      ) : subtask.status === "in-progress" ? (
                                        <CircleDotDashed className="h-4 w-4 text-blue-400/70 animate-spin" />
                                      ) : (
                                        <Circle className="text-neutral-700 h-4 w-4" />
                                      )}
                                    </div>

                                    <span
                                      className={`text-sm ${subtask.status === "completed" ? "text-neutral-500" : "text-neutral-300"}`}
                                    >
                                      {subtask.title}
                                    </span>
                                  </div>

                                  <AnimatePresence>
                                    {isSubtaskExpanded && subtask.description && (
                                      <motion.div 
                                        className="text-neutral-400 mt-1 ml-8 text-xs overflow-hidden pr-4"
                                        variants={subtaskDetailsVariants}
                                        initial="hidden"
                                        animate="visible"
                                        exit="hidden"
                                      >
                                        <p className="py-1">{subtask.description}</p>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </motion.li>
                              );
                            })}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </LayoutGroup>
      </motion.div>
    </div>
  );
}
