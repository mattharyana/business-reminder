'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { reminderStore } from '@/lib/store';
import { ContactGroup, Contact } from '@/lib/types';

interface ContactGroupsProps {
  userId: string;
}

const groupColors = [
  { name: 'Blue', value: '#3B82F6', bg: 'bg-blue-100', text: 'text-blue-800' },
  { name: 'Green', value: '#10B981', bg: 'bg-green-100', text: 'text-green-800' },
  { name: 'Purple', value: '#8B5CF6', bg: 'bg-purple-100', text: 'text-purple-800' },
  { name: 'Orange', value: '#F59E0B', bg: 'bg-orange-100', text: 'text-orange-800' },
  { name: 'Pink', value: '#EC4899', bg: 'bg-pink-100', text: 'text-pink-800' },
  { name: 'Red', value: '#EF4444', bg: 'bg-red-100', text: 'text-red-800' },
];

export function ContactGroups({ userId }: ContactGroupsProps) {
  const [groups, setGroups] = useState<ContactGroup[]>(reminderStore.getContactGroups(userId));
  const [contacts] = useState<Contact[]>(reminderStore.getContacts(userId));
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showManageDialog, setShowManageDialog] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<ContactGroup | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: groupColors[0].value,
    contactIds: [] as string[],
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      color: groupColors[0].value,
      contactIds: [],
    });
    setSelectedGroup(null);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) return;

    const groupData = {
      userId,
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      color: formData.color,
      contactIds: formData.contactIds,
    };

    if (selectedGroup) {
      // Update existing group (not implemented in store yet)
      // reminderStore.updateContactGroup(selectedGroup.id, groupData);
    } else {
      reminderStore.addContactGroup(groupData);
    }

    setGroups(reminderStore.getContactGroups(userId));
    resetForm();
    setShowCreateDialog(false);
    setShowManageDialog(false);
  };

  const handleDelete = (groupId: string) => {
    // reminderStore.deleteContactGroup(groupId);
    // setGroups(reminderStore.getContactGroups(userId));
  };

  const handleManageContacts = (group: ContactGroup) => {
    setSelectedGroup(group);
    setFormData({
      name: group.name,
      description: group.description || '',
      color: group.color,
      contactIds: group.contactIds,
    });
    setShowManageDialog(true);
  };

  const getColorClass = (color: string) => {
    const colorConfig = groupColors.find(c => c.value === color);
    return colorConfig ? { bg: colorConfig.bg, text: colorConfig.text } : { bg: 'bg-gray-100', text: 'text-gray-800' };
  };

  const getContactsInGroup = (group: ContactGroup) => {
    return contacts.filter(c => group.contactIds.includes(c.id));
  };

  const getContactsNotInGroup = (group: ContactGroup) => {
    return contacts.filter(c => !group.contactIds.includes(c.id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Contact Groups</h2>
          <p className="text-gray-600">Organize your contacts into groups for easier management</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={(open) => {
          setShowCreateDialog(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <span className="mr-2">+</span>
              Create Group
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Group</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Group Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., VIP Customers, Family Members"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Optional description for this group"
                  rows={3}
                />
              </div>

              <div>
                <Label>Group Color</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {groupColors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setFormData(prev => ({ ...prev, color: color.value }))}
                      className={`w-8 h-8 rounded-full border-2 ${
                        formData.color === color.value ? 'border-gray-900' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.name.trim()}
                  className="flex-1"
                >
                  Create Group
                </Button>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Groups Grid */}
      {groups.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-lg font-medium mb-2">No groups yet</h3>
            <p className="text-gray-600 mb-4">Create your first group to organize your contacts</p>
            <Button onClick={() => setShowCreateDialog(true)}>
              Create Your First Group
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group) => {
            const colorClass = getColorClass(group.color);
            const groupContacts = getContactsInGroup(group);

            return (
              <Card key={group.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: group.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-medium truncate">{group.name}</h3>
                          {group.description && (
                            <p className="text-sm text-gray-600 line-clamp-2">{group.description}</p>
                          )}
                        </div>
                      </div>
                      <Badge className={`${colorClass.bg} ${colorClass.text}`}>
                        {groupContacts.length}
                      </Badge>
                    </div>

                    {/* Contact previews */}
                    <div className="space-y-2">
                      <div className="flex -space-x-2">
                        {groupContacts.slice(0, 4).map((contact, index) => (
                          <div
                            key={contact.id}
                            className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                            title={contact.name}
                          >
                            {contact.name.charAt(0).toUpperCase()}
                          </div>
                        ))}
                        {groupContacts.length > 4 && (
                          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-xs font-medium border-2 border-white">
                            +{groupContacts.length - 4}
                          </div>
                        )}
                      </div>

                      {groupContacts.length > 0 && (
                        <div className="text-xs text-gray-500">
                          {groupContacts.slice(0, 2).map(c => c.name).join(', ')}
                          {groupContacts.length > 2 && ` and ${groupContacts.length - 2} more`}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleManageContacts(group)}
                        className="flex-1"
                      >
                        Manage
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Group</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{group.name}"? This will not delete the contacts themselves.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(group.id)}
                              className="bg-red-600 hover:bg-red-700"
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
          })}
        </div>
      )}

      {/* Manage Contacts Dialog */}
      <Dialog open={showManageDialog} onOpenChange={(open) => {
        setShowManageDialog(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Group: {selectedGroup?.name}</DialogTitle>
          </DialogHeader>
          {selectedGroup && (
            <div className="space-y-6">
              {/* Group Settings */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Group Name</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea
                    id="edit-description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={2}
                  />
                </div>
                <div>
                  <Label>Color</Label>
                  <div className="flex gap-2 mt-2">
                    {groupColors.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setFormData(prev => ({ ...prev, color: color.value }))}
                        className={`w-6 h-6 rounded-full border-2 ${
                          formData.color === color.value ? 'border-gray-900' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color.value }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Contact Management */}
              <div className="space-y-4">
                <h3 className="font-medium">Contacts in Group ({formData.contactIds.length})</h3>

                {/* Current contacts */}
                <div className="max-h-32 overflow-y-auto border rounded-md p-2 space-y-1">
                  {contacts
                    .filter(c => formData.contactIds.includes(c.id))
                    .map(contact => (
                      <div key={contact.id} className="flex items-center justify-between py-1">
                        <span className="text-sm">{contact.name}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            contactIds: prev.contactIds.filter(id => id !== contact.id)
                          }))}
                          className="text-red-600 hover:text-red-700 h-6 px-2"
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  {formData.contactIds.length === 0 && (
                    <p className="text-sm text-gray-500 py-2">No contacts in this group</p>
                  )}
                </div>

                {/* Available contacts */}
                <div>
                  <h4 className="font-medium text-sm mb-2">Add Contacts</h4>
                  <div className="max-h-32 overflow-y-auto border rounded-md p-2 space-y-1">
                    {contacts
                      .filter(c => !formData.contactIds.includes(c.id))
                      .map(contact => (
                        <div key={contact.id} className="flex items-center justify-between py-1">
                          <span className="text-sm">{contact.name}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setFormData(prev => ({
                              ...prev,
                              contactIds: [...prev.contactIds, contact.id]
                            }))}
                            className="text-green-600 hover:text-green-700 h-6 px-2"
                          >
                            Add
                          </Button>
                        </div>
                      ))}
                    {contacts.filter(c => !formData.contactIds.includes(c.id)).length === 0 && (
                      <p className="text-sm text-gray-500 py-2">All contacts are in this group</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSubmit} className="flex-1">
                  Save Changes
                </Button>
                <Button variant="outline" onClick={() => setShowManageDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
