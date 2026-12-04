import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Loader2, Search, Pencil, Trash2, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { hasConfiguredClassSection, normalizeSection, type ConfiguredClassSection } from '@/lib/csvValidation';
import { CLASS_LEVEL_OPTIONS, formatClassLabel, isSupportedClassCode } from '@/lib/classLevels';

interface Student {
  id: string;
  s_no: number;
  admission_no: string;
  name: string;
  dob: string;
  class: number;
  section: string;
  academic_year: string;
}

interface ClassSection extends ConfiguredClassSection {
  id: string;
  academic_year: string;
}

// Cap student listing at 3000 rows per academic year (3 batches of 1000).
const ROW_CAP = 3000;
const PAGE_SIZE = 1000;

const StudentDatabase: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const currentAcademicYearOptions = Array.from({ length: 5 }, (_, i) => {
    const y = currentYear - 2 + i;
    return `${y}-${y + 1}`;
  });
  const defaultAcademicYear = (() => {
    const now = new Date();
    const y = now.getFullYear();
    const startYear = now.getMonth() >= 3 ? y : y - 1;
    return `${startYear}-${startYear + 1}`;
  })();
  const [students, setStudents] = useState<Student[]>([]);
  const [classSectionRows, setClassSectionRows] = useState<ClassSection[]>([]);
  const [allSections, setAllSections] = useState<string[]>([]);
  const [allClasses, setAllClasses] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [editForm, setEditForm] = useState({ name: '', admission_no: '', dob: '', section: '', s_no: 0 });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const emptyAddForm = { name: '', admission_no: '', dob: '', class: '', section: '', s_no: '', academic_year: '' };
  const [addForm, setAddForm] = useState(emptyAddForm);
  const [isAdding, setIsAdding] = useState(false);
  const [setupYear, setSetupYear] = useState(defaultAcademicYear);
  const [setupClass, setSetupClass] = useState('');
  const [setupSection, setSetupSection] = useState('');
  const [isLoadingClassSections, setIsLoadingClassSections] = useState(false);
  const [isAddingClassSection, setIsAddingClassSection] = useState(false);
  const { toast } = useToast();

  /** Paginate through Supabase's 1000-row limit up to ROW_CAP. */
  const fetchPaginated = async <T,>(
    build: (from: number, to: number) => any,
  ): Promise<{ rows: T[]; truncated: boolean }> => {
    const all: T[] = [];
    for (let from = 0; from < ROW_CAP; from += PAGE_SIZE) {
      const to = Math.min(from + PAGE_SIZE - 1, ROW_CAP - 1);
      const { data, error } = await build(from, to);
      if (error) throw error;
      const batch = (data || []) as T[];
      all.push(...batch);
      if (batch.length < to - from + 1) return { rows: all, truncated: false };
    }
    return { rows: all, truncated: all.length >= ROW_CAP };
  };

  // Fetch distinct sections and classes from DB
  const fetchFilterOptions = async () => {
    try {
      const { rows } = await fetchPaginated<{ class: number; section: string }>((from, to) =>
        supabase.from('students').select('class, section').range(from, to),
      );
      setAllClasses([...new Set(rows.map((s) => s.class))].sort((a, b) => a - b));
      setAllSections([...new Set(rows.map((s) => s.section))].sort());
    } catch {}
  };

  const fetchClassSections = async () => {
    setIsLoadingClassSections(true);
    try {
      const { data, error } = await supabase
        .from('class_sections')
        .select('id, academic_year, class, section')
        .order('academic_year')
        .order('class')
        .order('section');
      if (error) throw error;
      setClassSectionRows((data || []) as ClassSection[]);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to load class and section options', variant: 'destructive' });
    } finally {
      setIsLoadingClassSections(false);
    }
  };

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const { rows, truncated: wasTruncated } = await fetchPaginated<Student>((from, to) => {
        let q = supabase
          .from('students')
          .select('*')
          .order('class')
          .order('section')
          .order('s_no')
          .range(from, to);
        if (selectedClass !== 'all') q = q.eq('class', Number(selectedClass));
        if (selectedSection !== 'all') q = q.eq('section', selectedSection);
        if (selectedYear !== 'all') q = q.eq('academic_year', selectedYear);
        return q;
      });
      setStudents(rows);
      setTruncated(wasTruncated);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast({ title: 'Error', description: 'Failed to load students', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFilterOptions();
    fetchClassSections();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [selectedClass, selectedSection, selectedYear]);

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.admission_no.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sections = allSections;
  const classes = allClasses;
  const years = [...new Set([
    ...currentAcademicYearOptions,
    ...classSectionRows.map((row) => row.academic_year),
    ...students.map((student) => student.academic_year),
  ])].sort();
  const setupYearRows = classSectionRows.filter((row) => row.academic_year === setupYear);
  const addYearRows = classSectionRows.filter((row) => row.academic_year === addForm.academic_year);
  const addClasses = [...new Set(addYearRows.map((row) => row.class))].sort((a, b) => a - b);
  const addSections = addYearRows
    .filter((row) => row.class === Number(addForm.class))
    .map((row) => normalizeSection(row.section))
    .filter((section, index, sections) => sections.indexOf(section) === index)
    .sort();

  const handleAddOpen = () => {
    const academicYear = selectedYear !== 'all' ? selectedYear : defaultAcademicYear;
    const availableRows = classSectionRows.filter((row) => row.academic_year === academicYear);
    const classValue = selectedClass !== 'all' && availableRows.some((row) => row.class === Number(selectedClass))
      ? selectedClass
      : '';
    const sectionIsConfigured = selectedSection !== 'all' && availableRows.some(
      (row) => row.class === Number(classValue) && normalizeSection(row.section) === normalizeSection(selectedSection),
    );
    setAddForm({
      ...emptyAddForm,
      academic_year: academicYear,
      class: classValue,
      section: sectionIsConfigured ? normalizeSection(selectedSection) : '',
    });
    setIsAddOpen(true);
  };

  const handleAddClassSection = async () => {
    const classNumber = Number(setupClass);
    const section = normalizeSection(setupSection);
    if (!setupYear || !setupClass || !setupSection.trim()) {
      toast({ title: 'Missing fields', description: 'Select an academic year and class, then enter a section', variant: 'destructive' });
      return;
    }
    if (!isSupportedClassCode(classNumber)) {
      toast({ title: 'Invalid class', description: 'Select PREKG, LKG, UKG, or a class from 1 to 12', variant: 'destructive' });
      return;
    }
    if (!/^[A-Z0-9]{1,5}$/.test(section)) {
      toast({ title: 'Invalid section', description: 'Use up to 5 letters or numbers for the section', variant: 'destructive' });
      return;
    }

    setIsAddingClassSection(true);
    try {
      const { error } = await supabase.from('class_sections').insert({
        academic_year: setupYear,
        class: classNumber,
        section,
      });
      if (error) {
        if (error.code === '23505') throw new Error('This class and section already exist for the selected year');
        throw error;
      }
      setSetupSection('');
      await fetchClassSections();
      toast({ title: 'Added', description: `Class ${formatClassLabel(classNumber)}, Section ${section} is available for ${setupYear}` });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to add class and section', variant: 'destructive' });
    } finally {
      setIsAddingClassSection(false);
    }
  };

  const handleAddSave = async () => {
    if (!addForm.name.trim() || !addForm.admission_no.trim() || !addForm.dob || !addForm.class || !addForm.section.trim() || !addForm.s_no || !addForm.academic_year) {
      toast({ title: 'Missing fields', description: 'All fields are required', variant: 'destructive' });
      return;
    }
    const classNum = Number(addForm.class);
    if (!isSupportedClassCode(classNum)) {
      toast({ title: 'Invalid class', description: 'Select PREKG, LKG, UKG, or a class from 1 to 12', variant: 'destructive' });
      return;
    }
    const normalizedSection = normalizeSection(addForm.section);
    if (!hasConfiguredClassSection(classNum, normalizedSection, addYearRows)) {
      toast({ title: 'Class and section not set up', description: 'Add this combination for the selected academic year before adding the student', variant: 'destructive' });
      return;
    }
    setIsAdding(true);
    try {
      const { error } = await supabase.from('students').insert({
        name: addForm.name.trim(),
        admission_no: addForm.admission_no.trim(),
        dob: addForm.dob,
        class: classNum,
        section: normalizedSection,
        s_no: parseInt(addForm.s_no),
        academic_year: addForm.academic_year,
      });
      if (error) throw error;
      toast({ title: 'Success', description: 'Student added successfully' });
      setIsAddOpen(false);
      fetchFilterOptions();
      fetchStudents();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to add student', variant: 'destructive' });
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditOpen = (student: Student) => {
    setEditStudent(student);
    setEditForm({
      name: student.name,
      admission_no: student.admission_no,
      dob: student.dob,
      section: student.section,
      s_no: student.s_no,
    });
  };

  const handleEditSave = async () => {
    if (!editStudent) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('students')
        .update({
          name: editForm.name,
          admission_no: editForm.admission_no,
          dob: editForm.dob,
          section: editForm.section,
          s_no: editForm.s_no,
        })
        .eq('id', editStudent.id);

      if (error) throw error;
      toast({ title: 'Success', description: 'Student updated successfully' });
      setEditStudent(null);
      fetchStudents();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to update student', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClassWise = async () => {
    if (selectedClass === 'all') {
      toast({ title: 'Error', description: 'Please select a specific class to delete', variant: 'destructive' });
      return;
    }
    setIsDeleting(true);
    try {
      let query = supabase.from('students').delete().eq('class', parseInt(selectedClass));
      if (selectedYear !== 'all') {
        query = query.eq('academic_year', selectedYear);
      }
      const { error } = await query;
      if (error) throw error;
      toast({ title: 'Deleted', description: `Students of Class ${selectedClass}${selectedYear !== 'all' ? ` (${selectedYear})` : ''} deleted successfully` });
      fetchStudents();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to delete students', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DashboardLayout title="Student Database">
      <div className="space-y-6 animate-fade-in">
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Filter students by class, section, and academic year</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 items-end">
              <div className="w-40">
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {classes.map((c) => (
                      <SelectItem key={c} value={c.toString()}>Class {formatClassLabel(c)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-40">
                <Select value={selectedSection} onValueChange={setSelectedSection}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Section" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sections</SelectItem>
                    {sections.map((s) => (
                      <SelectItem key={s} value={s}>Section {s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-40">
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="Academic Year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    {years.map((y) => (
                      <SelectItem key={y} value={y}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[200px] max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or admission number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              {selectedClass !== 'all' && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={isDeleting}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Class {selectedClass}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete all students in Class {selectedClass}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all students in Class {selectedClass}
                        {selectedYear !== 'all' ? ` for academic year ${selectedYear}` : ' across all academic years'}.
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteClassWise}>
                        {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Classes and Sections</CardTitle>
            <CardDescription>Set up the class and section choices available for student entry and Excel uploads.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
              <div className="space-y-2">
                <Label>Academic Year</Label>
                <Select value={setupYear} onValueChange={setSetupYear}>
                  <SelectTrigger><SelectValue placeholder="Select academic year" /></SelectTrigger>
                  <SelectContent>
                    {years.map((year) => <SelectItem key={year} value={year}>{year}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={setupClass || 'none'} onValueChange={(value) => setSetupClass(value === 'none' ? '' : value)}>
                  <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Select class</SelectItem>
                    {CLASS_LEVEL_OPTIONS.map(({ value, label }) => (
                      <SelectItem key={value} value={String(value)}>Class {label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Section</Label>
                <Input value={setupSection} onChange={(event) => setSetupSection(event.target.value)} maxLength={5} placeholder="e.g. A" />
              </div>
              <Button onClick={handleAddClassSection} disabled={isAddingClassSection || isLoadingClassSections}>
                {isAddingClassSection ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Add Class &amp; Section
              </Button>
            </div>
            {isLoadingClassSections ? (
              <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
            ) : setupYearRows.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">No class and section combinations are set up for {setupYear}.</p>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader><TableRow><TableHead>Academic Year</TableHead><TableHead>Class</TableHead><TableHead>Section</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {setupYearRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.academic_year}</TableCell>
                        <TableCell>{formatClassLabel(row.class)}</TableCell>
                        <TableCell>{normalizeSection(row.section)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Students ({filteredStudents.length})</CardTitle>
              <CardDescription>
                {selectedClass === 'all' ? 'All classes' : `Class ${selectedClass}`}
                {selectedSection !== 'all' && ` - Section ${selectedSection}`}
                {selectedYear !== 'all' && ` - ${selectedYear}`}
              </CardDescription>
            </div>
            <Button size="sm" onClick={handleAddOpen}>
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </CardHeader>
          <CardContent>
            {truncated && (
              <div className="mb-4 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning-foreground">
                Showing the first 3000 records. Narrow filters (class / section / year) to see more.
              </div>
            )}
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No students found. Upload student data to get started.
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">S.No</TableHead>
                      <TableHead>Admission No.</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>DOB</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Section</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead className="w-20">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>{student.s_no}</TableCell>
                        <TableCell className="font-mono">{student.admission_no}</TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{new Date(student.dob).toLocaleDateString()}</TableCell>
                        <TableCell>{formatClassLabel(student.class)}</TableCell>
                        <TableCell>{student.section}</TableCell>
                        <TableCell>{student.academic_year}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => handleEditOpen(student)} title="Edit student">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Student Dialog */}
      <Dialog open={!!editStudent} onOpenChange={(open) => !open && setEditStudent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription>Update student details below.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Admission No.</Label>
              <Input value={editForm.admission_no} onChange={(e) => setEditForm({ ...editForm, admission_no: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input type="date" value={editForm.dob} onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Section</Label>
              <Select value={editForm.section} onValueChange={(v) => setEditForm({ ...editForm, section: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sections.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>S.No</Label>
              <Input type="number" value={editForm.s_no} onChange={(e) => setEditForm({ ...editForm, s_no: parseInt(e.target.value) || 0 })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditStudent(null)}>Cancel</Button>
            <Button onClick={handleEditSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Student Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Student</DialogTitle>
            <DialogDescription>Enter the student's details.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2 col-span-2">
              <Label>Name</Label>
              <Input value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Admission No.</Label>
              <Input value={addForm.admission_no} onChange={(e) => setAddForm({ ...addForm, admission_no: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>S.No</Label>
              <Input type="number" value={addForm.s_no} onChange={(e) => setAddForm({ ...addForm, s_no: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input type="date" value={addForm.dob} onChange={(e) => setAddForm({ ...addForm, dob: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Class</Label>
              <Select value={addForm.class || 'none'} onValueChange={(value) => setAddForm({ ...addForm, class: value === 'none' ? '' : value, section: '' })}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select class</SelectItem>
                  {addClasses.map((classNumber) => <SelectItem key={classNumber} value={String(classNumber)}>Class {formatClassLabel(classNumber)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Section</Label>
              <Select value={addForm.section || 'none'} onValueChange={(value) => setAddForm({ ...addForm, section: value === 'none' ? '' : value })} disabled={!addForm.class}>
                <SelectTrigger><SelectValue placeholder="Select section" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select section</SelectItem>
                  {addSections.map((section) => <SelectItem key={section} value={section}>{section}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Academic Year</Label>
              <Select value={addForm.academic_year} onValueChange={(value) => setAddForm({ ...addForm, academic_year: value, class: '', section: '' })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSave} disabled={isAdding}>
              {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Add Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default StudentDatabase;
