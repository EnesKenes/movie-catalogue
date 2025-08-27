import React, {useEffect, useState} from 'react';
import {Card, CardContent} from '../../components/ui/card';
import {Button} from '../../components/ui/button';
import {Input} from '../../components/ui/input';
import {Badge} from '../../components/ui/badge';
import {Plus, Shield, Trash2, User, Users} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '../../components/ui/alert-dialog';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from '../../components/ui/dialog';
import {useToast} from '../../hooks/use-toast';
import {usePagedData} from '../../hooks/usePagedData';
import {useEntityManagement} from '../../hooks/useEntityManagement';
import apiService from '../../services/api';
import Header from '../../components/Layout/Header';
import SearchBar from "../../components/Movies/SearchBar.jsx";
import UserForm from "../../components/Forms/UserForm.jsx";
import Pagination from '../../components/Layout/Pagination';

// const ROLE_IDS = {USER: 1, ADMIN: 2};
// const ROLE_NAMES = ['USER', 'ADMIN'];

// Hash a string into a deterministic HSL color
const stringToHSL = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
    hash = hash & hash;
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 50%)`;
};

// Reusable component: Roles Badge
const RoleBadges = ({ roles, selectedRoles = [], onToggle, isEditable = false }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {roles.map(role => {
        const roleName = typeof role === 'string' ? role : role.name;
        const hasRole = selectedRoles.some(r => r.name === roleName) || !isEditable;
        const color = stringToHSL(roleName);

        return (
          <Badge
            key={roleName}
            style={{
              backgroundColor: color,
              color: '#fff',
              opacity: hasRole ? 1 : 0.5,
            }}
            className={isEditable ? "cursor-pointer select-none" : "text-xs"}
            onClick={isEditable ? () => onToggle(roleName) : undefined}
          >
            {roleName === 'ADMIN' && !isEditable && <Shield className="h-3 w-3 mr-1" />}
            {roleName}
          </Badge>
        );
      })}
    </div>
  );
};

const UserCard = ({user, onEdit, onDelete, onViewDetails}) => {
  const isAdmin = user.roles?.some(role => role.name === 'ADMIN');
  return (
    <Card key={user.id} className="bg-gradient-card border-border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-secondary rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-muted-foreground"/>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <h3 className="text-lg font-semibold text-foreground">{user.username}</h3>
                <RoleBadges roles={user.roles} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onViewDetails(user)}>View Details</Button>
            <Button variant="outline" size="sm" onClick={() => onEdit(user)}>Edit</Button>
            {!isAdmin && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4 mr-1"/> Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete User</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete user "{user.username}"? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(user.username)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const UsersManager = () => {
  const {toast} = useToast();

  // custom hooks for pagination and entity management
  const {
    data: users,
    loading,
    refetch,
    ...pagination
  } = usePagedData(
    (page, size) => apiService.getPagedUsers(page, size),
    [],
    10
  );

  const {
    isCreateOpen,
    setIsCreateOpen,
    editingEntity: editUser,
    setEditingEntity: setEditUser,
    filters,
    setFilters,
    applyFilters
  } = useEntityManagement(null, 'User');

  const [editedUsername, setEditedUsername] = useState('');
  const [editedRoles, setEditedRoles] = useState([]);
  const [newUser, setNewUser] = useState({username: '', password: '', roles: []});
  const [detailsUser, setDetailsUser] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [availableRoles, setAvailableRoles] = useState([]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await apiService.getRoles();
        const rolesArray = Array.isArray(response)
          ? response
          : response.data ?? response.content ?? [];
        setAvailableRoles(rolesArray);
      } catch (err) {
        console.error("Failed to fetch roles", err);
        setAvailableRoles([]);
      }
    };
    fetchRoles();
  }, []);

  const handleDeleteUser = async (username) => {
    try {
      await apiService.deleteUser(username);
      toast({title: "Success", description: "User deleted successfully"});
      refetch();
    } catch (error) {
      toast({variant: "destructive", title: "Error", description: error.message || "Failed to delete user"});
    }
  };

  const handleUpdateUser = async () => {
    if (!editUser) return;
    try {
      const payload = {
        username: editedUsername,
        roles: editedRoles.map(r => {
          const role = availableRoles.find(ar => ar.name === r.name);
          return { id: role?.id, name: r.name };
        })
      };
      await apiService.updateUser(editUser.username, payload);
      toast({title: "Success", description: "User updated successfully"});
      setEditUser(null);
      refetch();
    } catch (error) {
      toast({variant: "destructive", title: "Error", description: error.message || "Failed to update user"});
    }
  };

  const handleNewUserChange = (e) => {
    const {name, value} = e.target;
    setNewUser({...newUser, [name]: value});
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUser.username.trim() || !newUser.password.trim()) return;
    try {
      const payload = {
        username: newUser.username,
        password: newUser.password,
        roles: newUser.roles.map(r => ({id: ROLE_IDS[r.name], name: r.name}))
      };
      await apiService.register(payload);
      toast({title: "Success", description: "User created successfully"});
      setIsCreateOpen(false);
      setNewUser({username: '', password: '', roles: []});
      refetch();
    } catch (error) {
      toast({variant: "destructive", title: "Error", description: error.message || "Failed to create user"});
    }
  };

  const toggleRole = (roleName, isEdit = false) => {
    const state = isEdit ? editedRoles : newUser.roles;
    const setter = isEdit
      ? setEditedRoles
      : (val) => setNewUser(prev => ({ ...prev, roles: val }));

    const hasRole = state.some(r => r.name === roleName);
    setter(hasRole ? state.filter(r => r.name !== roleName) : [...state, { name: roleName }]);
  };

  const filteredUsers = users.filter(user => {

    const searchTerm = filters.searchTerm?.toLowerCase() || '';

    return user.username.toLowerCase().includes(searchTerm);x
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header/>
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-4">
            {Array.from({length: 6}).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded animate-pulse"></div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header/>
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">

          {/* Sub-header & Add User */}
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold text-foreground">Users Manager</h1>
              <p className="text-muted-foreground">Manage all user accounts</p>
              {pagination && (
                <Badge variant="secondary">
                  {pagination.totalElements ?? 0} users
                </Badge>
              )}
            </div>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2"/> Add User
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New User</DialogTitle>
                </DialogHeader>
                <UserForm
                  user={newUser}
                  setUser={setNewUser}
                  onChange={handleNewUserChange}
                  onSubmit={handleCreateUser}
                  onCancel={() => setIsCreateOpen(false)}
                  isEditing={false}
                />
              </DialogContent>
            </Dialog>
          </div>

          {/* Pagination Top */}
          {filteredUsers.length > 0 && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              fetchMovies={pagination.goToPage}
              pageSize={pagination.pageSize}
              setPageSize={pagination.changePageSize}
            />
          )}

          {/* Search Bar */}
          <SearchBar
            onSearch={(newFilters) => setFilters(newFilters)}
            onClear={() => setFilters({searchTerm: '', searchType: 'title', genre: '', year: ''})}
            initialFilters={filters}
          />

          {/* Users List */}
          <div className="space-y-1">
            {filteredUsers.map(user => (
              <UserCard
                key={user.id}
                user={user}
                onEdit={(u) => {
                  setEditUser(u);
                  setEditedUsername(u.username);
                  setEditedRoles(u.roles.map(r => ({name: r.name})));
                }}
                onDelete={handleDeleteUser}
                onViewDetails={(u) => {
                  setDetailsUser(u);
                  setIsDetailsOpen(true);
                }}
              />
            ))}
          </div>

          {/* Pagination Bottom */}
          {filteredUsers.length > 0 && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              fetchMovies={pagination.goToPage}
              pageSize={pagination.pageSize}
              setPageSize={pagination.changePageSize}
            />
          )}

          {/* No Users */}
          {filteredUsers.length === 0 && (
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4"/>
                <h3 className="text-lg font-semibold text-foreground mb-2">No users found</h3>
                <p className="text-muted-foreground">
                  {filters.searchTerm ? 'No users match your search criteria.' : 'No users in the system.'}
                </p>
              </CardContent>
            </Card>
          )}

          {/* User Details Dialog */}
          <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>User Details</DialogTitle>
              </DialogHeader>
              {!!detailsUser && (
                <div className="space-y-3">
                  {['Username', 'User ID', 'Email'].map((label) => (
                    <div key={label}>
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <div className="font-medium text-foreground">
                        {label === 'Username'
                          ? detailsUser.username
                          : label === 'User ID'
                            ? detailsUser.id
                            : detailsUser.email}
                      </div>
                    </div>
                  ))}
                  <div>
                    <span className="text-sm text-muted-foreground">Roles</span>
                    <RoleBadges roles={detailsUser.roles.map(r => r.name)}/>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>


          {/* Edit User Dialog */}
          <Dialog open={!!editUser} onOpenChange={(open) => !open && setEditUser(null)}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Edit User</DialogTitle>
              </DialogHeader>
              {!!editUser && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Username</label>
                    <Input value={editedUsername} onChange={e => setEditedUsername(e.target.value)}/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Roles</label>
                    <RoleBadges
                      roles={availableRoles}
                      selectedRoles={editedRoles}
                      onToggle={(r) => toggleRole(r, true)}
                      isEditable
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
                    <Button onClick={handleUpdateUser}>Save</Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  );
};

export default UsersManager;
