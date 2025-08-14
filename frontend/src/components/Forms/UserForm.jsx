import React from "react";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {Badge} from "../ui/badge";

const UserForm = ({ user, onChange, onSubmit, onCancel, isEditing, setUser }) => {
  const toggleRole = (roleName) => {
    const hasRole = user.roles.some(r => r.name === roleName);
    const updatedRoles = hasRole
      ? user.roles.filter(r => r.name !== roleName)
      : [...user.roles, { id: roleName, name: roleName }];
    setUser({ ...user, roles: updatedRoles });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-1">Username</label>
        <Input
          name="username"
          value={user.username}
          onChange={onChange}
          placeholder="Username"
          required
        />
      </div>

      {!isEditing && (
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Password</label>
          <Input
            type="password"
            name="password"
            value={user.password || ""}
            onChange={onChange}
            placeholder="Password"
            required
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-1">Roles</label>
        <div className="flex gap-2 flex-wrap">
          {["USER", "ADMIN"].map(roleName => {
            const hasRole = user.roles.some(r => r.name === roleName);
            return (
              <Badge
                key={roleName}
                variant={hasRole ? "default" : "secondary"}
                className="cursor-pointer select-none"
                onClick={() => toggleRole(roleName)}
              >
                {roleName}
              </Badge>
            );
          })}
        </div>
      </div>

      <div className="flex gap-2 pt-4 justify-end">
        <Button type="submit" className="flex-1">
          {isEditing ? "Update User" : "Create User"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default UserForm;
