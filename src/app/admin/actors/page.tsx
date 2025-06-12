"use client"

import { useState, useEffect } from "react"
import AdminHeader from "@/components/layout/admin-header"
import AdminAuthGuard from "@/components/layout/admin-auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Search, User, Star, Loader2 } from "lucide-react"
import { actorApi } from "@/lib/api"

interface Actor {
  actorId: number;
  actorName: string;
  actorProfile?: string;
}

export default function AdminActorsPage() {
  const [actors, setActors] = useState<Actor[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingActor, setEditingActor] = useState<Actor | null>(null)
  const [viewingActor, setViewingActor] = useState<Actor | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [actorForm, setActorForm] = useState({
    actorName: "",
    actorProfile: "",
  })

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    window.location.href = '/admin/login'
  }

  useEffect(() => {
    loadActors()
  }, [])

  const loadActors = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await actorApi.getAllActors()
      setActors(data || [])
    } catch (err) {
      setError('배우 목록을 불러오는 중 오류가 발생했습니다.')
      console.error('Load actors error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredActors = actors.filter((actor) =>
    actor.actorName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAddActor = async () => {
    try {
      setIsSaving(true)
      setError(null)
      
      await actorApi.createActor(actorForm)
      await loadActors()
      
      setActorForm({
        actorName: "",
        actorProfile: "",
      })
      alert('배우가 등록되었습니다.')
    } catch (err) {
      setError('배우 등록 중 오류가 발생했습니다.')
      console.error('Create actor error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEditActor = (actor: Actor) => {
    setEditingActor(actor)
    setActorForm({
      actorName: actor.actorName,
      actorProfile: actor.actorProfile || "",
    })
  }

  const handleUpdateActor = async () => {
    if (!editingActor) return
    
    try {
      setIsSaving(true)
      setError(null)
      
      await actorApi.updateActor(editingActor.actorId, actorForm)
      await loadActors()
      
      setEditingActor(null)
      setActorForm({
        actorName: "",
        actorProfile: "",
      })
      alert('배우 정보가 수정되었습니다.')
    } catch (err) {
      setError('배우 수정 중 오류가 발생했습니다.')
      console.error('Update actor error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteActor = async (actorId: number) => {
    if (!confirm('정말로 이 배우를 삭제하시겠습니까?')) return
    
    try {
      setError(null)
      await actorApi.deleteActor(actorId)
      await loadActors()
      alert('배우가 삭제되었습니다.')
    } catch (err) {
      setError('배우 삭제 중 오류가 발생했습니다.')
      console.error('Delete actor error:', err)
    }
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">배우 관리</h1>
              <p className="text-gray-600">배우 등록, 수정, 삭제를 관리합니다</p>
            </div>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  배우 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>새 배우 등록</DialogTitle>
                  <DialogDescription>
                    새로운 배우 정보를 입력하여 시스템에 등록하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="actorName">배우 이름*</Label>
                    <Input
                      id="actorName"
                      value={actorForm.actorName}
                      onChange={(e) => setActorForm({ ...actorForm, actorName: e.target.value })}
                      placeholder="배우 이름을 입력하세요"
                    />
                  </div>

                  <div>
                    <Label htmlFor="actorProfile">프로필</Label>
                    <Textarea
                      id="actorProfile"
                      value={actorForm.actorProfile}
                      onChange={(e) => setActorForm({ ...actorForm, actorProfile: e.target.value })}
                      placeholder="배우 프로필을 입력하세요 (선택사항)"
                      rows={4}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setActorForm({ actorName: "", actorProfile: "" })}
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button onClick={handleAddActor} disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    등록
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* 검색 */}
          <div className="mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="배우 이름으로 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">{error}</p>
              <button 
                onClick={loadActors}
                className="mt-2 text-red-600 underline hover:text-red-700"
              >
                다시 시도
              </button>
            </div>
          )}

          {/* 배우 목록 */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="ml-2">배우 목록을 불러오는 중...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredActors.map((actor) => (
                <Card key={actor.actorId}>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <h3 className="text-xl font-bold">{actor.actorName}</h3>
                      {actor.actorProfile && (
                        <p className="text-gray-600 text-sm line-clamp-3">
                          {actor.actorProfile}
                        </p>
                      )}
                      <div className="flex space-x-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditActor(actor)}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          수정
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteActor(actor.actorId)}
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          삭제
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredActors.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {searchTerm 
                  ? "검색 조건에 맞는 배우가 없습니다." 
                  : "등록된 배우가 없습니다."}
              </p>
            </div>
          )}

          {/* 배우 수정 모달 */}
          {editingActor && (
            <Dialog>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>배우 정보 수정</DialogTitle>
                  <DialogDescription>
                    배우 정보를 수정하고 저장하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-actorName">배우 이름*</Label>
                    <Input
                      id="edit-actorName"
                      value={actorForm.actorName}
                      onChange={(e) => setActorForm({ ...actorForm, actorName: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-actorProfile">프로필</Label>
                    <Textarea
                      id="edit-actorProfile"
                      value={actorForm.actorProfile}
                      onChange={(e) => setActorForm({ ...actorForm, actorProfile: e.target.value })}
                      rows={4}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setEditingActor(null)}
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button onClick={handleUpdateActor} disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    수정
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </main>
      </div>
    </AdminAuthGuard>
  )
}
