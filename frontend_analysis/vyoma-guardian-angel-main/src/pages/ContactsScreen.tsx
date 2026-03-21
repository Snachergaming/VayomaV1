import { useState } from 'react';
import { ArrowLeft, Plus, Phone, MessageSquare, Trash2, Edit2, Star, User, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import type { EmergencyContact } from '@/types';
import { useContacts } from '@/hooks/useContacts';
import PhoneInput from '@/components/PhoneInput';
import { contactSchema, formatFullPhone, parsePhoneNumber } from '@/lib/phone-utils';

const ContactsScreen = () => {
  const { contacts, loading, addContact, updateContact, deleteContact } = useContacts();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [relationship, setRelationship] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setName('');
    setCountryCode('+91');
    setPhoneNumber('');
    setRelationship('');
    setIsPrimary(false);
    setEditingContact(null);
    setFormErrors({});
  };

  const handleOpenDialog = (contact?: EmergencyContact) => {
    if (contact) {
      setEditingContact(contact);
      setName(contact.name);
      const parsed = parsePhoneNumber(contact.phone);
      setCountryCode(parsed.countryCode);
      setPhoneNumber(parsed.phoneNumber);
      setRelationship(contact.relationship);
      setIsPrimary(contact.isPrimary);
    } else {
      resetForm();
    }
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    // Validate form data
    const result = contactSchema.safeParse({
      name,
      countryCode,
      phoneNumber,
      relationship,
      isPrimary,
    });

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        errors[field] = err.message;
      });
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setSaving(true);

    const fullPhone = formatFullPhone(countryCode, phoneNumber);
    let success: boolean;

    if (editingContact) {
      success = await updateContact(editingContact.id, { 
        name, 
        phone: fullPhone, 
        relationship, 
        isPrimary 
      });
      if (success) toast.success('Contact updated');
    } else {
      success = await addContact({ name, phone: fullPhone, relationship, isPrimary });
      if (success) toast.success('Contact added');
    }

    setSaving(false);

    if (success) {
      setIsDialogOpen(false);
      resetForm();
    } else {
      toast.error('Failed to save contact');
    }
  };

  const handleDelete = async (id: string) => {
    const success = await deleteContact(id);
    if (success) {
      toast.success('Contact deleted');
    } else {
      toast.error('Failed to delete contact');
    }
  };

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const handleMessage = (phone: string) => {
    window.open(`sms:${phone}`, '_self');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-env-padding">
      {/* Header */}
      <div className="gradient-primary p-4 flex items-center gap-4">
        <Link to="/home">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-white font-display font-bold text-xl">Emergency Contacts</h1>
          <p className="text-white/70 text-sm">{contacts.length} contacts saved</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20"
          onClick={() => handleOpenDialog()}
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {/* Contacts List */}
      <div className="p-4 space-y-3">
        {contacts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <User className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">No emergency contacts yet</p>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="w-4 h-4 mr-2" />
                Add Contact
              </Button>
            </CardContent>
          </Card>
        ) : (
          contacts.map((contact) => (
            <Card key={contact.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold truncate">{contact.name}</p>
                      {contact.isPrimary && (
                        <Star className="w-4 h-4 text-warning fill-warning" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{contact.phone}</p>
                    {contact.relationship && (
                      <p className="text-xs text-muted-foreground">{contact.relationship}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-safe hover:bg-safe/10"
                      onClick={() => handleCall(contact.phone)}
                    >
                      <Phone className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-primary hover:bg-primary/10"
                      onClick={() => handleMessage(contact.phone)}
                    >
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenDialog(contact)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(contact.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingContact ? 'Edit Contact' : 'Add Emergency Contact'}
            </DialogTitle>
            <DialogDescription>
              {editingContact
                ? 'Update contact details'
                : 'Add someone who can help in emergencies'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formErrors.name) {
                    setFormErrors((prev) => ({ ...prev, name: '' }));
                  }
                }}
                placeholder="Contact name"
                className={formErrors.name ? 'border-destructive' : ''}
              />
              {formErrors.name && (
                <p className="text-sm text-destructive">{formErrors.name}</p>
              )}
            </div>
            <PhoneInput
              countryCode={countryCode}
              phoneNumber={phoneNumber}
              onCountryCodeChange={(code) => {
                setCountryCode(code);
                if (formErrors.countryCode) {
                  setFormErrors((prev) => ({ ...prev, countryCode: '' }));
                }
              }}
              onPhoneNumberChange={(num) => {
                setPhoneNumber(num);
                if (formErrors.phoneNumber) {
                  setFormErrors((prev) => ({ ...prev, phoneNumber: '' }));
                }
              }}
              error={formErrors.phoneNumber || formErrors.countryCode}
              disabled={saving}
            />
            <div className="space-y-2">
              <Label htmlFor="relationship">Relationship</Label>
              <Select value={relationship} onValueChange={setRelationship}>
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="parent">Parent</SelectItem>
                  <SelectItem value="sibling">Sibling</SelectItem>
                  <SelectItem value="spouse">Spouse</SelectItem>
                  <SelectItem value="friend">Friend</SelectItem>
                  <SelectItem value="relative">Relative</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="primary"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="rounded border-primary"
              />
              <Label htmlFor="primary" className="text-sm">
                Set as primary contact (called first in emergencies)
              </Label>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 gradient-primary" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {editingContact ? 'Update' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContactsScreen;
