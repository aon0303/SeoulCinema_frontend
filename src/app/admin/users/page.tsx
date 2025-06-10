"use client"

import { useState, useEffect } from "react"
import AdminHeader from "@/components/layout/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Eye, Edit, Trash2, UserPlus, Gift, Send, Users } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { userApi, couponApi } from "@/lib/api"

interface User {
  id: string
  customerInputId: string
  customerName: string
  email?: string
  phone: string
  birthDate: string
  grade: string
  points: number
  joinDate: string
  totalSpent?: number
  movieCount?: number
  status: string
  lastLogin?: string
}

interface Coupon {
  couponId: number
  couponName: string
  couponValue: string
  status: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGrade, setSelectedGrade] = useState("전체")
  const [selectedStatus, setSelectedStatus] = useState("전체")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isIssueCouponDialogOpen, setIsIssueCouponDialogOpen] = useState(false)
  const [selectedUserForCoupon, setSelectedUserForCoupon] = useState<User | null>(null)
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([])
  const [selectedCouponId, setSelectedCouponId] = useState<string>("")
  const [couponQuantity, setCouponQuantity] = useState(1)
  const [couponMessage, setCouponMessage] = useState("")

  const grades = ["전체", "일반", "실버", "골드", "VIP"]
  const statuses = ["전체", "활성", "비활성", "정지"]

  // 사용자 목록 로드
  const loadUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const usersData = await userApi.getAllUsers()
      // 백엔드 데이터를 프론트엔드 형식으로 변환
      const formattedUsers = usersData.map((user: any) => ({
        id: user.customerId.toString(),
        customerInputId: user.customerInputId,
        customerName: user.customerName,
        email: user.email || '',
        phone: user.phone,
        birthDate: user.birthDate,
        grade: user.level?.levelName || '일반',
        points: user.points || 0,
        joinDate: user.joinDate,
        totalSpent: 0, // 백엔드에서 계산된 값이 없으면 0
        movieCount: 0, // 백엔드에서 계산된 값이 없으면 0
        status: user.authority === 'A' ? '활성' : user.authority === 'M' ? '활성' : '비활성',
        lastLogin: '', // 백엔드에 없는 정보
      }))
      setUsers(formattedUsers)
    } catch (err) {
      console.error('Failed to load users:', err)
      setError('사용자 목록을 불러오는데 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 쿠폰 목록 로드
  const loadCoupons = async () => {
    try {
      const couponsData = await couponApi.getAllCoupons()
      setAvailableCoupons(couponsData.map((coupon: any) => ({
        couponId: coupon.couponId,
        couponName: coupon.couponName,
        couponValue: coupon.discountValue ? `${coupon.discountValue}원 할인` : `${coupon.discountRate}% 할인`,
        status: coupon.isActive ? "활성" : "비활성"
      })))
    } catch (err) {
      console.error('Failed to load coupons:', err)
    }
  }

  useEffect(() => {
    loadUsers()
    loadCoupons()
  }, [])

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      user.customerInputId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGrade = selectedGrade === "전체" || user.grade === selectedGrade
    const matchesStatus = selectedStatus === "전체" || user.status === selectedStatus
    return matchesSearch && matchesGrade && matchesStatus
  })

  const handleViewUser = (user: User) => {
    setSelectedUser(user)
  }

  const handleEditUser = (customerInputId: string) => {
    console.log("회원 정보 수정:", customerInputId)
    alert("회원 정보 수정 기능은 추후 구현 예정입니다.")
  }

  const handleDeleteUser = (customerInputId: string) => {
    if (confirm("정말로 이 회원을 삭제하시겠습니까?")) {
      alert("회원 삭제 기능은 추후 구현 예정입니다.")
    }
  }

  const handleChangeGrade = async (customerInputId: string, newGrade: string) => {
    try {
      // 등급 변경 시 티켓 수를 기반으로 업데이트 (예시로 10개 설정)
      const ticketCount = getTicketCountForGrade(newGrade)
      await userApi.updateUserLevel(customerInputId, ticketCount)
      
      // 사용자 목록 새로고침
      loadUsers()
      alert(`회원 등급이 ${newGrade}로 변경되었습니다.`)
    } catch (err) {
      console.error('Failed to change user grade:', err)
      alert('등급 변경에 실패했습니다.')
    }
  }

  const getTicketCountForGrade = (grade: string) => {
    switch (grade) {
      case "일반": return 0
      case "실버": return 10
      case "골드": return 30
      case "VIP": return 50
      default: return 0
    }
  }

  const handleChangeStatus = (customerInputId: string, newStatus: string) => {
    alert("회원 상태 변경 기능은 추후 구현 예정입니다.")
  }

  const handleIssueCoupon = async () => {
    if (!selectedUserForCoupon || !selectedCouponId) {
      alert("필수 정보를 입력해주세요.")
      return
    }

    try {
      await userApi.issueCouponToUser(selectedUserForCoupon.customerInputId, parseInt(selectedCouponId))
      alert(`${selectedUserForCoupon.customerName}님에게 쿠폰이 발급되었습니다.`)
      setIsIssueCouponDialogOpen(false)
      setSelectedUserForCoupon(null)
      setSelectedCouponId("")
      setCouponMessage("")
    } catch (err) {
      console.error('Failed to issue coupon:', err)
      alert('쿠폰 발급에 실패했습니다.')
    }
  }

  const renderEmptyState = () => (
    <div className="text-center py-12">
      <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">회원 정보</h3>
      <p className="text-gray-500 mb-4">
        현재 회원 목록 조회 기능이 준비 중입니다.
      </p>
      <p className="text-sm text-gray-400">
        개별 회원에 대한 쿠폰 발급 및 등급 관리는 회원 ID를 직접 입력하여 사용 가능합니다.
      </p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
              <AdminHeader />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">회원 관리</h1>
            <p className="text-gray-600">회원 정보와 등급을 관리합니다</p>
          </div>

          <Button onClick={() => alert("회원 등록 기능은 추후 구현 예정입니다.")}>
            <UserPlus className="w-4 h-4 mr-2" />
            회원 등록
          </Button>
        </div>

        {/* 검색 및 필터 */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="이름, 이메일 또는 ID로 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((grade) => (
                    <SelectItem key={grade} value={grade}>
                      {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* 오류 표시 */}
        {error && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="text-red-600">{error}</div>
              <Button 
                onClick={loadUsers}
                className="mt-2"
                variant="outline"
                size="sm"
              >
                다시 시도
              </Button>
            </CardContent>
          </Card>
        )}

        {/* 로딩 상태 */}
        {loading && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="text-center">사용자 목록을 불러오는 중...</div>
            </CardContent>
          </Card>
        )}

        {/* 회원 목록 또는 빈 상태 */}
        {!loading && (
          <div className="grid gap-4">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <Card key={user.customerInputId}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="font-semibold">{user.customerName[0]}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{user.customerName}</h3>
                          <p className="text-gray-600">{user.customerInputId}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant={user.grade === "VIP" ? "default" : "secondary"}>{user.grade}</Badge>
                            <Badge variant={user.status === "활성" ? "default" : "destructive"}>{user.status}</Badge>
                            <span className="text-sm text-gray-500">포인트: {user.points.toLocaleString()}P</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm text-gray-600 mb-2">
                          <div>가입일: {user.joinDate}</div>
                          <div>전화번호: {user.phone}</div>
                          {user.lastLogin && <div>최근 로그인: {user.lastLogin}</div>}
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedUserForCoupon(user)
                              setIsIssueCouponDialogOpen(true)
                            }}
                          >
                            <Gift className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleViewUser(user)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleEditUser(user.customerInputId)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteUser(user.customerInputId)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* 등급 및 상태 변경 */}
                    <div className="mt-4 pt-4 border-t flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">등급 변경:</span>
                        <Select value={user.grade} onValueChange={(value) => handleChangeGrade(user.customerInputId, value)}>
                          <SelectTrigger className="w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {grades.slice(1).map((grade) => (
                              <SelectItem key={grade} value={grade}>
                                {grade}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">상태 변경:</span>
                        <Select value={user.status} onValueChange={(value) => handleChangeStatus(user.customerInputId, value)}>
                          <SelectTrigger className="w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statuses.slice(1).map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              renderEmptyState()
            )}
          </div>
        )}

        {/* 회원 상세 정보 다이얼로그 */}
        {selectedUser && (
          <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>회원 상세 정보</DialogTitle>
                <DialogDescription>{selectedUser.customerName}님의 상세 정보입니다</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">기본 정보</h4>
                    <div className="space-y-2 text-sm">
                      <div>이름: {selectedUser.customerName}</div>
                      <div>ID: {selectedUser.customerInputId}</div>
                      <div>휴대폰: {selectedUser.phone}</div>
                      <div>생년월일: {selectedUser.birthDate}</div>
                      <div>가입일: {selectedUser.joinDate}</div>
                      {selectedUser.lastLogin && <div>최근 로그인: {selectedUser.lastLogin}</div>}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">이용 현황</h4>
                    <div className="space-y-2 text-sm">
                      <div>회원 등급: {selectedUser.grade}</div>
                      <div>계정 상태: {selectedUser.status}</div>
                      <div>보유 포인트: {selectedUser.points.toLocaleString()}P</div>
                      {selectedUser.movieCount && <div>총 관람 영화: {selectedUser.movieCount}편</div>}
                      {selectedUser.totalSpent && <div>총 이용금액: {selectedUser.totalSpent.toLocaleString()}원</div>}
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* 개별 쿠폰 발급 다이얼로그 */}
        {selectedUserForCoupon && (
          <Dialog open={isIssueCouponDialogOpen} onOpenChange={setIsIssueCouponDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>쿠폰 발급</DialogTitle>
                <DialogDescription>{selectedUserForCoupon.customerName}님에게 쿠폰을 발급합니다</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">발급 대상 회원</h4>
                  <div className="text-sm space-y-1">
                    <div>이름: {selectedUserForCoupon.customerName}</div>
                    <div>ID: {selectedUserForCoupon.customerInputId}</div>
                    <div>등급: {selectedUserForCoupon.grade}</div>
                    <div>포인트: {selectedUserForCoupon.points.toLocaleString()}P</div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="coupon-select">발급할 쿠폰</Label>
                  <Select value={selectedCouponId} onValueChange={setSelectedCouponId}>
                    <SelectTrigger>
                      <SelectValue placeholder="쿠폰을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCoupons.filter(coupon => coupon.status === "활성").map((coupon) => (
                        <SelectItem key={coupon.couponId} value={coupon.couponId.toString()}>
                          {coupon.couponName} ({coupon.couponValue})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="quantity">발급 수량</Label>
                  <Input 
                    id="quantity" 
                    type="number" 
                    value={couponQuantity}
                    onChange={(e) => setCouponQuantity(parseInt(e.target.value))}
                    min="1" 
                    max="10" 
                  />
                </div>

                <div>
                  <Label htmlFor="message">발급 메시지</Label>
                  <Textarea 
                    id="message" 
                    placeholder="쿠폰 발급과 함께 전송할 메시지를 입력하세요" 
                    rows={3}
                    value={couponMessage}
                    onChange={(e) => setCouponMessage(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsIssueCouponDialogOpen(false)
                    setSelectedUserForCoupon(null)
                    setSelectedCouponId("")
                    setCouponMessage("")
                  }}
                >
                  취소
                </Button>
                <Button onClick={handleIssueCoupon}>
                  <Send className="w-4 h-4 mr-2" />
                  발급
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* 직접 ID로 쿠폰 발급하는 섹션 추가 */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">회원 ID로 직접 쿠폰 발급</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <Label htmlFor="direct-user-id">회원 ID</Label>
                <Input
                  id="direct-user-id"
                  placeholder="회원 ID를 입력하세요"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="direct-coupon">쿠폰 선택</Label>
                <Select value={selectedCouponId} onValueChange={setSelectedCouponId}>
                  <SelectTrigger>
                    <SelectValue placeholder="쿠폰 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCoupons.filter(coupon => coupon.status === "활성").map((coupon) => (
                      <SelectItem key={coupon.couponId} value={coupon.couponId.toString()}>
                        {coupon.couponName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={async () => {
                  if (!searchTerm || !selectedCouponId) {
                    alert("회원 ID와 쿠폰을 선택해주세요.")
                    return
                  }
                  try {
                    await userApi.issueCouponToUser(searchTerm, parseInt(selectedCouponId))
                    alert("쿠폰이 발급되었습니다.")
                    setSearchTerm("")
                    setSelectedCouponId("")
                  } catch (err) {
                    console.error(err)
                    alert("쿠폰 발급에 실패했습니다.")
                  }
                }}
              >
                <Gift className="w-4 h-4 mr-2" />
                쿠폰 발급
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

