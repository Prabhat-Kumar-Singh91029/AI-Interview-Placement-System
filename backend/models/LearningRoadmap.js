const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  taskId: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  day: {
    type: String,
    default: 'Day 1',
  },
  dayNumber: {
    type: Number,
    default: 1,
  },
  category: {
    type: String,
    enum: ['Technical Theory', 'Coding Practice', 'Aptitude', 'Project & Resume', 'Mock Interview', 'Company Prep'],
    default: 'Technical Theory',
  },
  topic: {
    type: String,
    default: 'General',
  },
  isWeakAreaTask: {
    type: Boolean,
    default: false,
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner',
  },
  estimatedMinutes: {
    type: Number,
    default: 45,
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  completedAt: {
    type: Date,
    default: null,
  },
  actionLink: {
    type: String,
    default: '/practice',
  },
});

const weekSchema = new mongoose.Schema({
  weekNumber: {
    type: Number,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  theme: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  tasks: [taskSchema],
});

const learningRoadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
      default: 'Full Stack Developer',
    },
    durationDays: {
      type: Number,
      enum: [7, 15, 30],
      default: 30,
    },
    weakTopicsFocus: {
      type: [String],
      default: [],
    },
    totalTasks: {
      type: Number,
      default: 0,
    },
    completedTasks: {
      type: Number,
      default: 0,
    },
    progressPercentage: {
      type: Number,
      default: 0,
    },
    currentWeek: {
      type: Number,
      default: 1,
    },
    weeks: [weekSchema],
    lastSyncedAt: {
      type: Date,
      default: Date.now,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Method to recalculate progress
learningRoadmapSchema.methods.recalculateProgress = function () {
  let total = 0;
  let completed = 0;

  this.weeks.forEach((week) => {
    week.tasks.forEach((task) => {
      total += 1;
      if (task.isCompleted) {
        completed += 1;
      }
    });
  });

  this.totalTasks = total;
  this.completedTasks = completed;
  this.progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
};

module.exports = mongoose.model('LearningRoadmap', learningRoadmapSchema);
