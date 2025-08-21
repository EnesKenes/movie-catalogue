import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '../ui/dialog';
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
} from '../ui/alert-dialog';
import { Edit, Trash2, User } from "lucide-react";
import DirectorForm from "../Forms/DirectorForm";

const DirectorListItem = ({
                            director,
                            editingDirector,
                            setEditingDirector,
                            handleUpdateDirector,
                            handleDeleteDirector,
                          }) => {
  return (
    <Card key={director.id} className="bg-gradient-card border-border pb-2">
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          {/* Director Info */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-secondary rounded-full flex items-center justify-center">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-medium text-foreground">
                {director.name}
              </h3>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Edit Dialog */}
            <Dialog
              open={editingDirector?.id === director.id}
              onOpenChange={(open) =>
                open
                  ? setEditingDirector({ ...director })
                  : setEditingDirector(null)
              }
            >
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Director</DialogTitle>
                </DialogHeader>
                {editingDirector && (
                  <DirectorForm
                    director={editingDirector}
                    onChange={(e) =>
                      setEditingDirector({
                        ...editingDirector,
                        name: e.target.value,
                      })
                    }
                    onSubmit={handleUpdateDirector}
                    onCancel={() => setEditingDirector(null)}
                    isEditing={true}
                  />
                )}
              </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Director</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{director.name}"? This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDeleteDirector(director.id)}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DirectorListItem;
