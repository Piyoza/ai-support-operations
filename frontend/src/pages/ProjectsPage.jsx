import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label, Textarea } from '../components/ui/Input';
import {
  Plus,
  FolderOpen,
  CheckCircle,
  Clock,
  AlertCircle,
  Briefcase,
  Zap,
  Users,
  Wrench,
  Calendar,
  TrendingUp,
  FileText,
  Edit,
  CheckSquare,
  UserPlus,
  X,
} from 'lucide-react';

// Sample data
const sampleProjects = [
  { id: 1, name: 'AI Chatbot Integration', dueDate: '2024-01-15', priority: 'high', daysRemaining: 5, status: 'active', category: 'AI Projects' },
  { id: 2, name: 'Email Automation System', dueDate: '2024-01-10', priority: 'critical', daysRemaining: 0, status: 'overdue', category: 'Service Desk Projects' },
  { id: 3, name: 'Dashboard Enhancement', dueDate: '2024-01-25', priority: 'medium', daysRemaining: 15, status: 'active', category: 'Internal Tools' },
  { id: 4, name: 'Database Migration', dueDate: '2024-01-20', priority: 'high', daysRemaining: 10, status: 'active', category: 'Service Desk Projects' },
];

const categories = [
  { id: 1, name: 'AI Projects', icon: Zap, count: 12, color: 'bg-purple-100 dark:bg-purple-900' },
  { id: 2, name: 'Service Desk Projects', icon: Briefcase, count: 8, color: 'bg-blue-100 dark:bg-blue-900' },
  { id: 3, name: 'Customer Support Projects', icon: Users, count: 5, color: 'bg-green-100 dark:bg-green-900' },
  { id: 4, name: 'Internal Tools', icon: Wrench, count: 3, color: 'bg-orange-100 dark:bg-orange-900' },
];

const recentActivities = [
  { id: 1, type: 'created', description: 'Project "AI Chatbot Integration" created', timestamp: '2 hours ago', icon: FileText, projectId: 1 },
  { id: 2, type: 'updated', description: 'Project "Email Automation System" updated', timestamp: '4 hours ago', icon: Edit, projectId: 2 },
  { id: 3, type: 'assigned', description: 'John Doe assigned to "Dashboard Enhancement"', timestamp: '1 day ago', icon: UserPlus, projectId: 3 },
  { id: 4, type: 'completed', description: 'Project "API Documentation" completed', timestamp: '2 days ago', icon: CheckSquare, projectId: 5 },
  { id: 5, type: 'created', description: 'Project "Database Migration" created', timestamp: '3 days ago', icon: FileText, projectId: 4 },
];

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    priority: 'medium',
    dueDate: '',
    assignedUser: '',
  });

  const handleCreateProject = (e) => {
    e.preventDefault();
    console.log('Creating project:', formData);
    setFormData({ name: '', description: '', category: '', priority: 'medium', dueDate: '', assignedUser: '' });
    setIsModalOpen(false);
    // Show success message or navigate
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSummaryCardClick = (filterType) => {
    setActiveFilter(filterType);
    setSelectedCategory(null);
  };

  const handleCategoryClick = (categoryName) => {
    setSelectedCategory(categoryName);
    setActiveFilter(null);
  };

  const handleProjectClick = (projectId) => {
    // Navigate to project detail page or show modal
    console.log('Viewing project:', projectId);
    // You can navigate to a detail page: navigate(`/projects/${projectId}`);
  };

  const handleActivityClick = (activity) => {
    console.log('Viewing activity:', activity);
    if (activity.projectId) {
      handleProjectClick(activity.projectId);
    }
  };

  // Calculate project stats
  const totalProjects = sampleProjects.length;
  const activeProjects = sampleProjects.filter((p) => p.status === 'active').length;
  const completedProjects = 24;
  const overdueProjects = sampleProjects.filter((p) => p.status === 'overdue').length;

  // Filter projects based on active filter
  let filteredProjects = sampleProjects;
  if (activeFilter === 'total') {
    filteredProjects = sampleProjects;
  } else if (activeFilter === 'active') {
    filteredProjects = sampleProjects.filter((p) => p.status === 'active');
  } else if (activeFilter === 'overdue') {
    filteredProjects = sampleProjects.filter((p) => p.status === 'overdue');
  } else if (selectedCategory) {
    filteredProjects = sampleProjects.filter((p) => p.category === selectedCategory);
  }

  const summaryCards = [
    { label: 'Total Projects', count: totalProjects, icon: FolderOpen, color: 'blue', filterType: 'total' },
    { label: 'Active Projects', count: activeProjects, icon: TrendingUp, color: 'green', filterType: 'active' },
    { label: 'Completed Projects', count: completedProjects, icon: CheckCircle, color: 'purple', filterType: 'completed' },
    { label: 'Overdue Projects', count: overdueProjects, icon: AlertCircle, color: 'red', filterType: 'overdue' },
  ];

  const colorMap = {
    blue: 'bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300',
    green: 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300',
    purple: 'bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300',
    red: 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300',
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Projects</h2>
          <p className="text-[var(--color-muted)] mt-1">
            {activeFilter || selectedCategory ? `Filtering: ${activeFilter || selectedCategory}` : 'Manage and track your projects efficiently'}
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus size={20} />
          New Project
        </Button>
      </div>

      {/* Clear Filter Button */}
      {(activeFilter || selectedCategory) && (
        <Button
          onClick={() => {
            setActiveFilter(null);
            setSelectedCategory(null);
          }}
          className="bg-gray-500 hover:bg-gray-600 text-white"
        >
          Clear Filter
        </Button>
      )}

      {/* Project Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, index) => {
          const Icon = card.icon;
          const cardColorClass = colorMap[card.color];
          const isActive = activeFilter === card.filterType;
          return (
            <button
              key={index}
              onClick={() => handleSummaryCardClick(card.filterType)}
              className={`p-6 rounded-lg border ${cardColorClass} transition-all hover:shadow-lg hover:scale-105 cursor-pointer ring-offset-2 ${
                isActive ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between text-left">
                <div>
                  <p className="text-sm font-medium opacity-75">{card.label}</p>
                  <p className="text-3xl font-bold mt-2">{card.count}</p>
                </div>
                <Icon size={28} className="opacity-50" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Project Categories */}
      <div>
        <h3 className="text-xl font-bold mb-4">Project Categories</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((category) => {
            const CategoryIcon = category.icon;
            const isSelected = selectedCategory === category.name;
            return (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.name)}
                className={`text-left transition-all hover:shadow-lg hover:scale-105 cursor-pointer rounded-lg border ${
                  isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : 'border-[var(--color-border)]'
                }`}
              >
                <Card>
                  <CardContent className="pt-6">
                    <div className={`w-12 h-12 rounded-lg ${category.color} flex items-center justify-center mb-4`}>
                      <CategoryIcon size={24} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <h4 className="font-semibold">{category.name}</h4>
                    <p className="text-sm text-[var(--color-muted)] mt-2">{category.count} projects</p>
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Deadlines / Filtered Projects */}
      <div>
        <h3 className="text-xl font-bold mb-4">
          {selectedCategory ? `${selectedCategory}` : 'Upcoming Deadlines'}
        </h3>
        <Card>
          <CardContent className="pt-6">
            {filteredProjects.length > 0 ? (
              <div className="space-y-3">
                {filteredProjects.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => handleProjectClick(project.id)}
                    className={`w-full p-4 rounded-lg border flex items-center justify-between transition-all hover:shadow-md hover:scale-105 text-left ${
                      project.status === 'overdue'
                        ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900'
                        : 'bg-[var(--color-card)] border-[var(--color-border)] hover:bg-[var(--color-muted)]'
                    }`}
                  >
                    <div className="flex-1">
                      <p className="font-medium">{project.name}</p>
                      <p className="text-sm text-[var(--color-muted)] mt-1">
                        Due: {new Date(project.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm px-3 py-1 rounded-full font-medium ${getPriorityColor(project.priority)}`}>
                        {project.priority.charAt(0).toUpperCase() + project.priority.slice(1)}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          project.status === 'overdue' ? 'text-red-700 dark:text-red-300' : 'text-[var(--color-muted)]'
                        }`}
                      >
                        {project.status === 'overdue' ? '⚠️ Overdue' : `${project.daysRemaining}d left`}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-center text-[var(--color-muted)] py-8">No projects found</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {recentActivities.map((activity) => {
                const ActivityIcon = activity.icon;
                return (
                  <button
                    key={activity.id}
                    onClick={() => handleActivityClick(activity)}
                    className="w-full flex gap-4 pb-4 px-2 py-2 border-b border-[var(--color-border)] last:border-b-0 rounded transition-colors hover:bg-[var(--color-muted)] hover:bg-opacity-20 text-left"
                  >
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                        <ActivityIcon size={20} className="text-blue-700 dark:text-blue-300" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.description}</p>
                      <p className="text-xs text-[var(--color-muted)] mt-1">{activity.timestamp}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Original Project Requests Card */}
      <Card>
        <CardHeader>
          <CardTitle>Project Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--color-muted)]">
            This page is reserved for project intake and monitoring. Select a project request from the Requests page to view details.
          </p>
        </CardContent>
      </Card>

      {/* Create Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-[var(--color-card)] rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border)]">
              <h3 className="text-lg font-bold">Create New Project</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-[var(--color-muted)] rounded-md transition-colors"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter project name"
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter project description"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="mt-1 w-full h-10 rounded-lg border border-[var(--color-border)] bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority *</Label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    required
                    className="mt-1 w-full h-10 rounded-lg border border-[var(--color-border)] bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dueDate">Due Date *</Label>
                  <Input
                    id="dueDate"
                    name="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="assignedUser">Assigned User</Label>
                  <Input
                    id="assignedUser"
                    name="assignedUser"
                    type="text"
                    value={formData.assignedUser}
                    onChange={handleInputChange}
                    placeholder="User email or name"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Create Project
                </Button>
                <Button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-[var(--color-muted)] hover:bg-[var(--color-border)] text-[var(--color-text)]"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
