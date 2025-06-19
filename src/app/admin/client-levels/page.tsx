"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { clientLevelApi } from "@/lib/api/clientLevel"
import { ClientLevel } from "@/types/member/clientLevel"
import AdminHeader from "@/components/layout/admin-header"
import AdminAuthGuard from "@/components/layout/admin-auth-guard"

export default function ClientLevelsPage() {
    const [levels, setLevels] = useState<ClientLevel[]>([])
    const [newLevel, setNewLevel] = useState<Partial<ClientLevel>>({
        levelId: 0,
        levelName: "",
        rewardRate: 0
    })
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [editingLevel, setEditingLevel] = useState<ClientLevel | null>(null)
    const [editForm, setEditForm] = useState<Partial<ClientLevel>>({
        levelName: "",
        rewardRate: 0
    })

    // 등급 목록 로드
    const loadLevels = async () => {
        try {
            const data = await clientLevelApi.getAllLevels()
            setLevels(data)
        } catch (error) {
            alert("등급 목록을 불러오는데 실패했습니다.")
        }
    }

    useEffect(() => {
        loadLevels()
    }, [])

    // 새 등급 추가
    const handleAddLevel = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await clientLevelApi.createLevel(newLevel as ClientLevel)
            alert("새로운 등급이 추가되었습니다.")
            setNewLevel({ levelId: 0, levelName: "", rewardRate: 0 })
            loadLevels()
        } catch (error) {
            alert("새로운 등급을 추가하는데 실패했습니다.")
        }
    }

    // 등급 수정 다이얼로그 열기
    const handleEditLevel = (level: ClientLevel) => {
        setEditingLevel(level)
        setEditForm({
            levelName: level.levelName,
            rewardRate: level.rewardRate
        })
        setEditDialogOpen(true)
    }

    // 등급 수정 제출
    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingLevel) return

        try {
            console.log('수정할 등급 정보:', editingLevel.levelId, editForm)
            // ClientLevelRequest에 필요한 모든 필드 포함
            const updateData = {
                levelId: editingLevel.levelId,
                levelName: editForm.levelName,
                rewardRate: editForm.rewardRate
            }
            await clientLevelApi.updateLevel(editingLevel.levelId, updateData)
            alert("등급 정보가 수정되었습니다.")
            setEditDialogOpen(false)
            setEditingLevel(null)
            setEditForm({ levelName: "", rewardRate: 0 })
            await loadLevels()
        } catch (error) {
            console.error('등급 수정 에러:', error)
            alert(`등급 정보를 수정하는데 실패했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`)
        }
    }

    // 등급 삭제
    const handleDeleteLevel = async (levelId: number) => {
        if (!confirm("정말로 이 등급을 삭제하시겠습니까?")) return

        try {
            console.log('삭제할 등급 ID:', levelId)
            await clientLevelApi.deleteLevel(levelId)
            alert("등급이 삭제되었습니다.")
            // 삭제 후 즉시 목록 새로고침
            await loadLevels()
        } catch (error) {
            console.error('등급 삭제 에러:', error)
            alert(`등급을 삭제하는데 실패했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`)
        }
    }

    return (
        <AdminAuthGuard>
            <div className="min-h-screen bg-slate-50">
                <AdminHeader />
                <main className="container mx-auto px-4 py-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900">등급 관리</h1>
                        <p className="text-slate-600 mt-2">고객 등급을 관리합니다</p>
                    </div>

                    {/* 새 등급 추가 폼 */}
                    <Card className="mb-8">
                        <CardHeader>
                            <CardTitle>새 등급 추가</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleAddLevel} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <Input
                                        type="number"
                                        placeholder="등급 ID"
                                        value={newLevel.levelId || ""}
                                        onChange={(e) => setNewLevel({ ...newLevel, levelId: parseInt(e.target.value) })}
                                        required
                                    />
                                    <Input
                                        type="text"
                                        placeholder="등급 이름"
                                        value={newLevel.levelName || ""}
                                        onChange={(e) => setNewLevel({ ...newLevel, levelName: e.target.value })}
                                        required
                                    />
                                    <Input
                                        type="number"
                                        placeholder="리워드 비율"
                                        value={newLevel.rewardRate || ""}
                                        onChange={(e) => setNewLevel({ ...newLevel, rewardRate: parseFloat(e.target.value) || 0 })}
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        required
                                    />
                                </div>
                                <Button type="submit">등급 추가</Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* 등급 목록 */}
                    <Card>
                        <CardHeader>
                            <CardTitle>등급 목록</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="bg-slate-100">
                                            <th className="p-4 text-left">등급 ID</th>
                                            <th className="p-4 text-left">등급 이름</th>
                                            <th className="p-4 text-left">리워드 비율</th>
                                            <th className="p-4 text-left">관리</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {levels.map((level) => (
                                            <tr key={level.levelId} className="border-b">
                                                <td className="p-4">{level.levelId}</td>
                                                <td className="p-4">{level.levelName}</td>
                                                <td className="p-4">{level.rewardRate}</td>
                                                <td className="p-4">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleEditLevel(level)}
                                                        >
                                                            수정
                                                        </Button>
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() => handleDeleteLevel(level.levelId)}
                                                        >
                                                            삭제
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 등급 수정 다이얼로그 */}
                    <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>등급 수정</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleEditSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">등급 이름</label>
                                    <Input
                                        type="text"
                                        value={editForm.levelName || ""}
                                        onChange={(e) => setEditForm({ ...editForm, levelName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">리워드 비율</label>
                                    <Input
                                        type="number"
                                        value={editForm.rewardRate || ""}
                                        onChange={(e) => setEditForm({ ...editForm, rewardRate: parseFloat(e.target.value) || 0 })}
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        required
                                    />
                                </div>
                                <div className="flex gap-2 pt-4">
                                    <Button type="submit" className="flex-1">
                                        수정
                                    </Button>
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        className="flex-1"
                                        onClick={() => setEditDialogOpen(false)}
                                    >
                                        취소
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </main>
            </div>
        </AdminAuthGuard>
    )
} 