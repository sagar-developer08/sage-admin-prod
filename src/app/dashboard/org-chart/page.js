'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  ReactFlowProvider,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { orgChartAPI, employeeAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Network,
  Loader2,
  User,
  Users,
  Building2,
  Mail,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Custom Node Component
const EmployeeNode = ({ data }) => {
  return (
    <div className="px-4 py-3 bg-white border-2 border-[#301CA0] rounded-lg shadow-lg min-w-[200px] relative">
      {/* Top Handle - for incoming connections (from manager) */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ 
          background: '#301CA0',
          width: '12px',
          height: '12px',
          border: '2px solid white',
        }}
      />
      
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] flex items-center justify-center text-white font-bold">
          {data.employee?.name?.charAt(0) || 'E'}
        </div>
        <div className="flex-1">
          <div className="font-semibold text-sm text-gray-800">{data.employee?.name || 'Employee'}</div>
          <div className="text-xs text-gray-500">{data.employee?.position || 'Position'}</div>
        </div>
      </div>
      <div className="text-xs text-gray-600 space-y-1">
        <div className="flex items-center gap-1">
          <Building2 className="h-3 w-3" />
          <span>{data.employee?.department || 'Department'}</span>
        </div>
        {data.teamSize > 0 && (
          <div className="flex items-center gap-1 text-[#301CA0]">
            <Users className="h-3 w-3" />
            <span>{data.teamSize} team members</span>
          </div>
        )}
      </div>
      
      {/* Bottom Handle - for outgoing connections (to team members) */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ 
          background: '#301CA0',
          width: '12px',
          height: '12px',
          border: '2px solid white',
        }}
      />
    </div>
  );
};

const nodeTypes = {
  employeeNode: EmployeeNode,
};

function OrgChartContent() {
  const [loading, setLoading] = useState(true);
  const [orgChartData, setOrgChartData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [assignFormData, setAssignFormData] = useState({
    employeeId: '',
    managerId: '',
  });
  const [departmentFilter, setDepartmentFilter] = useState('');
  const reactFlowWrapper = useRef(null);

  useEffect(() => {
    loadData();
  }, [departmentFilter]);

  useEffect(() => {
    if (orgChartData.length > 0) {
      buildFlowChart(orgChartData);
    }
  }, [orgChartData]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [orgRes, empRes] = await Promise.all([
        orgChartAPI.get({ department: departmentFilter || undefined }),
        employeeAPI.getAll(),
      ]);
      setOrgChartData(orgRes.orgChart || []);
      setEmployees(empRes.employees || []);
    } catch (error) {
      console.error('Error loading org chart:', error);
    } finally {
      setLoading(false);
    }
  };

  const buildFlowChart = (hierarchy) => {
    const newNodes = [];
    const newEdges = [];
    const nodeMap = new Map();
    
    const levelHeight = 180;
    const horizontalSpacing = 280;
    const nodeWidth = 220;

    // First pass: Create all nodes and store in map
    const createNodeMap = (employees, level = 0) => {
      if (!employees || employees.length === 0) return;

      employees.forEach((emp) => {
        const nodeId = emp._id?.toString() || emp.id || `node-${emp.name}`;
        
        if (!nodeMap.has(nodeId)) {
          nodeMap.set(nodeId, {
            id: nodeId,
            employee: emp,
            level: level,
            children: emp.children || [],
          });
        }

        if (emp.children && emp.children.length > 0) {
          createNodeMap(emp.children, level + 1);
        }
      });
    };

    // Create node map for all employees
    createNodeMap(hierarchy, 0);

    // Second pass: Position nodes hierarchically
    const positionNodes = (employees, level = 0, startX = 0, startY = 0) => {
      if (!employees || employees.length === 0) return { totalWidth: 0, maxY: startY };

      let currentX = startX;
      let maxY = startY;
      const nodePositions = [];

      employees.forEach((emp) => {
        const nodeId = emp._id?.toString() || emp.id || `node-${emp.name}`;
        const nodeInfo = nodeMap.get(nodeId);
        
        if (!nodeInfo) return;

        // Calculate width needed for children
        let childrenWidth = 0;
        if (emp.children && emp.children.length > 0) {
          const childResult = positionNodes(emp.children, level + 1, currentX, startY + levelHeight);
          childrenWidth = childResult.totalWidth;
          maxY = Math.max(maxY, childResult.maxY);
        }

        // Position current node
        const nodeX = childrenWidth > 0 
          ? currentX + (childrenWidth - nodeWidth) / 2 
          : currentX;
        const nodeY = startY + (level * levelHeight);

        nodePositions.push({
          nodeId,
          x: nodeX,
          y: nodeY,
          width: Math.max(nodeWidth, childrenWidth),
        });

        // Create node
        newNodes.push({
          id: nodeId,
          type: 'employeeNode',
          position: { x: nodeX, y: nodeY },
          data: {
            employee: {
              name: emp.name,
              position: emp.position,
              department: emp.department,
              email: emp.email,
              employeeId: emp.employeeId,
              profileImage: emp.profileImage,
            },
            teamSize: emp.teamSize || 0,
          },
        });

        // Create edges to children
        if (emp.children && emp.children.length > 0) {
          emp.children.forEach((child) => {
            const childId = child._id?.toString() || child.id;
            newEdges.push({
              id: `edge-${nodeId}-${childId}`,
              source: nodeId,
              target: childId,
              sourceHandle: 'source',
              targetHandle: 'target',
              type: 'smoothstep',
              animated: false,
              markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 20,
                height: 20,
                color: '#301CA0',
              },
              style: { 
                stroke: '#301CA0', 
                strokeWidth: 2.5,
              },
            });
          });
        }

        currentX += Math.max(nodeWidth, childrenWidth) + horizontalSpacing;
      });

      const totalWidth = currentX - horizontalSpacing;
      return { totalWidth, maxY };
    };

    // Calculate total width needed and center the chart
    const result = positionNodes(hierarchy, 0, 0, 50);
    const totalWidth = result.totalWidth;
    const centerOffset = totalWidth / 2;

    // Center all nodes
    newNodes.forEach((node) => {
      node.position.x = node.position.x - centerOffset;
    });

    setNodes(newNodes);
    setEdges(newEdges);
  };

  const handleAssignManager = async (e) => {
    e.preventDefault();
    try {
      const managerId = assignFormData.managerId === "none" || assignFormData.managerId === "" ? null : assignFormData.managerId;
      await orgChartAPI.assignManager(assignFormData.employeeId, managerId);
      setIsAssignDialogOpen(false);
      setAssignFormData({ employeeId: '', managerId: '' });
      loadData();
      showToast.success('Manager assigned successfully!');
    } catch (error) {
      console.error('Error assigning manager:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error assigning manager: ${errorMessage}`);
    }
  };

  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: false,
        style: { stroke: '#301CA0', strokeWidth: 2.5 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: '#301CA0',
        },
        sourceHandle: 'source',
        targetHandle: 'target',
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading organization chart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-[#F1E2E2]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <Network className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Organization Chart
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Visualize your company hierarchy
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Select value={departmentFilter || "all"} onValueChange={(value) => setDepartmentFilter(value === "all" ? "" : value)}>
            <SelectTrigger className="w-48 border-[#F1E2E2] focus:border-[#301CA0]">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {[...new Set(employees.map(e => e.department).filter(Boolean))].map((dept) => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => setIsAssignDialogOpen(true)}
                className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white shadow-lg shadow-[#301CA0]/20"
              >
                <Settings className="h-4 w-4 mr-2" />
                Assign Manager
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Assign Manager</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAssignManager} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Employee *</Label>
                  <Select
                    value={assignFormData.employeeId}
                    onValueChange={(value) => setAssignFormData({ ...assignFormData, employeeId: value })}
                    required
                  >
                    <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp._id} value={emp._id}>
                          {emp.name} ({emp.employeeId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Manager (Select "No Manager" to remove)</Label>
                  <Select
                    value={assignFormData.managerId || "none"}
                    onValueChange={(value) => setAssignFormData({ ...assignFormData, managerId: value === "none" ? null : value })}
                  >
                    <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                      <SelectValue placeholder="Select manager (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Manager</SelectItem>
                      {employees
                        .filter(emp => emp._id !== assignFormData.employeeId)
                        .map((emp) => (
                          <SelectItem key={emp._id} value={emp._id}>
                            {emp.name} ({emp.employeeId})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAssignDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white"
                  >
                    Assign
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* React Flow Chart */}
      <div ref={reactFlowWrapper} className="h-[calc(100vh-280px)] border-2 border-[#F1E2E2] rounded-lg bg-white overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={(reactFlowInstance) => {
            // Fit view when initialized
            setTimeout(() => {
              reactFlowInstance.fitView({ padding: 0.2, maxZoom: 1.5 });
            }, 100);
          }}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 1.5 }}
          defaultEdgeOptions={{
            type: 'smoothstep',
            animated: false,
            style: { stroke: '#301CA0', strokeWidth: 2.5 },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 20,
              height: 20,
              color: '#301CA0',
            },
            sourceHandle: 'source',
            targetHandle: 'target',
          }}
          connectionLineStyle={{ stroke: '#301CA0', strokeWidth: 2.5 }}
          attributionPosition="bottom-left"
          minZoom={0.1}
          maxZoom={2}
        >
          <Background color="#f1f5f9" gap={16} />
          <Controls 
            showInteractive={false}
            style={{ button: { backgroundColor: '#301CA0', color: 'white' } }}
          />
          <MiniMap
            nodeColor={(node) => {
              if (node.type === 'employeeNode') return '#301CA0';
              return '#e2e8f0';
            }}
            maskColor="rgba(48, 28, 160, 0.1)"
            style={{ backgroundColor: '#f8fafc' }}
            pannable
            zoomable
          />
        </ReactFlow>
      </div>
    </div>
  );
}

export default function OrgChartPage() {
  return (
    <ReactFlowProvider>
      <OrgChartContent />
    </ReactFlowProvider>
  );
}

