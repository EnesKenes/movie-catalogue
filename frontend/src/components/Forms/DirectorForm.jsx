import React from 'react';

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

const DirectorForm = ({ director, onChange, onSubmit, onCancel, isEditing }) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={director.name}
          onChange={onChange}
          placeholder="Director name"
          required
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="flex-1">
          {isEditing ? 'Update Director' : 'Create Director'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default DirectorForm;
