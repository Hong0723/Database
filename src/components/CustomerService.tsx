import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Separator } from "./ui/separator";
import { PhoneCall, Mail, MessageCircle, ChevronDown, Search, Clock } from "lucide-react";
import { toast } from "sonner";

export function CustomerService() {
  const [activeTab, setActiveTab] = useState<"faq" | "notice">("faq");
  const [searchQuery, setSearchQuery] = useState("");

  const faqData = [
    {
      category: "주문/결제",
      items: [
        {
          question: "주문 취소는 어떻게 하나요?",
          answer: "주문 취소는 '마이페이지 > 주문 내역'에서 가능합니다. 상품이 배송 준비 중인 경우 취소가 불가능할 수 있으니, 빠른 시일 내에 취소 요청을 해주시기 바랍니다.",
        },
        {
          question: "결제 수단은 어떤 것들이 있나요?",
          answer: "신용카드, 무통장 입금, 휴대폰 결제, 카카오페이, 토스페이 등 다양한 결제 수단을 지원합니다. 결제 단계에서 원하시는 결제 수단을 선택하실 수 있습니다.",
        },
        {
          question: "쿠폰은 어떻게 사용하나요?",
          answer: "주문/결제 페이지에서 '쿠폰 선택' 섹션에서 보유하신 쿠폰을 선택하실 수 있습니다. 사용 조건을 충족하는 쿠폰만 적용 가능합니다.",
        },
      ],
    },
    {
      category: "배송",
      items: [
        {
          question: "배송비는 얼마인가요?",
          answer: "기본 배송비는 3,000원이며, 50,000원 이상 구매 시 무료배송입니다. 일부 도서산간 지역은 추가 배송비가 발생할 수 있습니다.",
        },
        {
          question: "배송 기간은 얼마나 걸리나요?",
          answer: "일반적으로 주문 후 2-3일 이내에 배송됩니다. 주말 및 공휴일은 배송이 지연될 수 있으며, 제주도 및 도서산간 지역은 추가 1-2일이 소요될 수 있습니다.",
        },
        {
          question: "배송지 변경이 가능한가요?",
          answer: "배송 준비 중 상태 이전까지는 '마이페이지 > 주문 내역'에서 배송지 변경이 가능합니다. 이미 배송이 시작된 경우에는 변경이 불가능합니다.",
        },
      ],
    },
    {
      category: "교환/환불",
      items: [
        {
          question: "교환 및 환불 절차가 어떻게 되나요?",
          answer: "상품 수령 후 7일 이내에 '마이페이지 > 주문 내역'에서 교환/환불 신청이 가능합니다. 상품의 택과 라벨이 훼손되지 않은 상태여야 하며, 착용하거나 세탁한 제품은 교환/환불이 불가능합니다.",
        },
        {
          question: "환불은 언제 완료되나요?",
          answer: "반품 상품이 창고에 도착한 후 검수가 완료되면, 결제 수단에 따라 3-7영업일 내에 환불이 완료됩니다.",
        },
        {
          question: "교환/환불 배송비는 누가 부담하나요?",
          answer: "단순 변심의 경우 고객님께서 왕복 배송비(6,000원)를 부담하셔야 합니다. 상품 하자나 오배송의 경우 당사에서 배송비를 부담합니다.",
        },
      ],
    },
    {
      category: "회원정보",
      items: [
        {
          question: "비밀번호를 잊어버렸어요.",
          answer: "로그인 페이지에서 '비밀번호 찾기'를 클릭하시면 가입하신 이메일로 비밀번호 재설정 링크를 보내드립니다.",
        },
        {
          question: "회원 탈퇴는 어떻게 하나요?",
          answer: "'마이페이지 > 회원정보 수정' 하단에서 회원 탈퇴가 가능합니다. 탈퇴 시 보유하신 적립금과 쿠폰은 모두 소멸되며, 복구가 불가능합니다.",
        },
      ],
    },
    {
      category: "상품",
      items: [
        {
          question: "사이즈 정보는 어디서 확인하나요?",
          answer: "각 상품 상세 페이지에서 상세한 사이즈 정보를 확인하실 수 있습니다. 사이즈가 맞지 않을 경우 교환이 가능합니다.",
        },
        {
          question: "재입고 알림을 받을 수 있나요?",
          answer: "품절된 상품 페이지에서 '재입고 알림 신청' 버튼을 클릭하시면, 재입고 시 알림을 받으실 수 있습니다.",
        },
      ],
    },
  ];

  const notices = [
    {
      id: 1,
      title: "[공지] 2025년 설날 연휴 배송 안내",
      date: "2025.01.15",
      content: "설날 연휴 기간(1/28~2/1) 동안 배송이 지연될 수 있습니다. 연휴 기간 주문 건은 2월 2일부터 순차적으로 발송됩니다.",
    },
    {
      id: 2,
      title: "[이벤트] 신규 회원 가입 이벤트",
      date: "2025.01.10",
      content: "신규 회원 가입 시 즉시 사용 가능한 10,000원 할인 쿠폰을 드립니다. 이벤트 기간: 2025.01.01 ~ 2025.03.31",
    },
    {
      id: 3,
      title: "[안내] 개인정보 처리방침 개정 안내",
      date: "2025.01.05",
      content: "개인정보 처리방침이 2025년 1월 10일부로 개정됩니다. 주요 변경사항은 홈페이지에서 확인하실 수 있습니다.",
    },
  ];

  const filteredFaqData = faqData
    .map(category => ({
      ...category,
      items: category.items.filter(
        item =>
          item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.answer.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter(category => category.items.length > 0);

  return (
    <div className="min-h-screen bg-blue-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2">고객센터</h1>
          <p className="text-gray-600">궁금하신 사항을 빠르게 해결해드립니다</p>
        </div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <PhoneCall className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">전화 문의</p>
                <p className="font-medium">1588-1234</p>
                <p className="text-xs text-gray-500">평일 09:00 - 18:00</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Mail className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">이메일 문의</p>
                <p className="font-medium">help@dankook.com</p>
                <p className="text-xs text-gray-500">24시간 접수 가능</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">카카오톡 문의</p>
                <p className="font-medium">@DanKook</p>
                <p className="text-xs text-gray-500">평일 09:00 - 18:00</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6 flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("faq")}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === "faq"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            자주 묻는 질문
          </button>
          <button
            onClick={() => setActiveTab("notice")}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === "notice"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            공지사항
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "faq" && (
          <div className="space-y-6">
            {/* Search Bar */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="궁금한 내용을 검색해보세요"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardContent>
            </Card>

            {/* FAQ List */}
            {filteredFaqData.map((category, idx) => (
              <Card key={idx} className="bg-white">
                <CardHeader>
                  <CardTitle>{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {category.items.map((item, itemIdx) => (
                      <AccordionItem key={itemIdx} value={`item-${idx}-${itemIdx}`}>
                        <AccordionTrigger className="text-left">
                          <span className="flex items-start gap-2">
                            <span className="text-blue-600 flex-shrink-0">Q.</span>
                            <span>{item.question}</span>
                          </span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="pl-6 text-gray-700">
                            <span className="text-blue-600 font-medium">A.</span> {item.answer}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            ))}

            {filteredFaqData.length === 0 && (
              <Card className="bg-white">
                <CardContent className="text-center py-12 text-gray-500">
                  <p>검색 결과가 없습니다.</p>
                  <p className="text-sm mt-1">다른 검색어를 입력해보세요.</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === "notice" && (
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>공지사항</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notices.map((notice) => (
                  <div key={notice.id} className="border-b pb-4 last:border-b-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{notice.title}</h3>
                      <span className="text-sm text-gray-500 flex-shrink-0 ml-4">
                        {notice.date}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{notice.content}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}