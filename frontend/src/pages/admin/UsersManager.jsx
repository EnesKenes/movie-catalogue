import React, {useState} from 'react';
import {Card, CardContent} from '../../components/ui/card';
import {Button} from '../../components/ui/button';
import {Input} from '../../components/ui/input';
import {Badge} from '../../components/ui/badge';
import {Calendar, Plus, Shield, Trash2, User, Users} from "lucide-react";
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

  const ROLE_IDS = {
    USER: 1,
    ADMIN: 2
  };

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
        roles: editedRoles.map(r => ({id: ROLE_IDS[r.name], name: r.name}))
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

  const filteredUsers = applyFilters(users);

  const toggleRole = (roleName, isEdit = false) => {
    if (isEdit) {
      const hasRole = editedRoles.some(r => r.name === roleName);
      setEditedRoles(hasRole ? editedRoles.filter(r => r.name !== roleName) : [...editedRoles, {name: roleName}]);
    } else {
      const hasRole = newUser.roles.some(r => r.name === roleName);
      setNewUser({
        ...newUser,
        roles: hasRole ? newUser.roles.filter(r => r.name !== roleName) : [...newUser.roles, {name: roleName}]
      });
    }
  };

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
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold text-foreground">Users Manager</h1>
              <p className="text-muted-foreground">Manage all user accounts</p>
              {pagination && (
                <Badge variant="secondary">
                  {pagination.totalElements ?? 0} directors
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

          <SearchBar
            onSearch={(newFilters) => setFilters(newFilters)}
            onClear={() => setFilters({searchTerm: '', searchType: 'title', genre: '', year: ''})}
            initialFilters={filters}
          />

          {/* Users List */}
          <div className="space-y-1">
            {filteredUsers.map(user => (
              <Card key={user.id} className="bg-gradient-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-secondary rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-muted-foreground"/>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold text-foreground">{user.username}</h3>
                          <div className="flex gap-1">
                            {(user.roles || []).map(role => (
                              <Badge
                                key={role.id}
                                variant={role.name === 'ADMIN' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {role.name === 'ADMIN' && <Shield className="h-3 w-3 mr-1"/>}
                                {role.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>ID: {user.id}</span>
                          {user.createdAt && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3"/>
                              <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => {
                        setDetailsUser(user);
                        setIsDetailsOpen(true);
                      }}>
                        View Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditUser(user);
                          setEditedUsername(user.username);
                          setEditedRoles(user.roles.map(r => ({name: r.name})));
                        }}
                      >
                        Edit
                      </Button>
                      {!user.roles?.some(role => role.name === 'ADMIN') && (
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
                              <AlertDialogAction onClick={() => handleDeleteUser(user.username)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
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
              {detailsUser && (
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-muted-foreground">Username</span>
                    <div className="font-medium text-foreground">{detailsUser.username}</div>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">User ID</span>
                    <div className="font-medium text-foreground">{detailsUser.id}</div>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Roles</span>
                    <div className="flex gap-1 flex-wrap mt-1">
                      {(detailsUser.roles || []).map((role) => (
                        <Badge key={role.id} variant={role.name === 'ADMIN' ? 'default' : 'secondary'} className="text-xs">
                          {role.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {detailsUser.createdAt && (
                    <div>
                      <span className="text-sm text-muted-foreground">Joined</span>
                      <div className="font-medium text-foreground">{new Date(detailsUser.createdAt).toLocaleString()}</div>
                    </div>
                  )}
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
              {editUser && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Username</label>
                    <Input value={editedUsername} onChange={e => setEditedUsername(e.target.value)}/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Roles</label>
                    <div className="flex flex-wrap gap-2">
                      {['USER', 'ADMIN'].map(roleName => {
                        const hasRole = editedRoles.some(r => r.name === roleName);
                        return (
                          <Badge
                            key={roleName}
                            variant={hasRole ? 'default' : 'secondary'}
                            className="cursor-pointer select-none"
                            onClick={() => toggleRole(roleName, true)}
                          >
                            {roleName}
                          </Badge>
                        );
                      })}
                    </div>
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
