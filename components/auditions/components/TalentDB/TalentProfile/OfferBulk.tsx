// import React from 'react'

// export default function OfferBulk() {
//   return (
//     <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
//         <SheetContent side="right" className="w-[800px] flex flex-col p-0">
//           <SheetHeader className="p-6 border-b">
//             <SheetTitle className="flex items-center gap-2">
//               <ShoppingCart className="w-5 h-5" />
//               Hiring Cart
//             </SheetTitle>
//             <SheetDescription>
//               Review and send bulk offers to selected talent
//             </SheetDescription>
//           </SheetHeader>

//           <div className="flex-1 overflow-y-auto p-4">
//             {cartItems.length === 0 ? (
//               <div className="flex flex-col items-center justify-center h-full text-center py-12">
//                 <ShoppingCart className="w-16 h-16 text-slate-300 mb-4" />
//                 <h3 className="text-lg font-semibold text-slate-700 mb-2">Your cart is empty</h3>
//                 <p className="text-sm text-slate-500">
//                   Browse talent profiles and add pricing options to your cart
//                 </p>
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {cartItems.map((item) => (
//                   <Card key={item.id} className="border-slate-200">
//                     <CardContent className="py-3 px-3">
//                       <div className="flex items-center gap-2">
//                         <Avatar className="w-10 h-10 shrink-0">
//                           <AvatarImage src={item.talentPhoto} />
//                           <AvatarFallback>
//                             {item.talentName.split(' ').map(n => n[0]).join('')}
//                           </AvatarFallback>
//                         </Avatar>
//                         <div className="flex-1 min-w-0">
//                           <h4 className="font-semibold text-sm text-slate-900 truncate">
//                             {item.talentName}
//                           </h4>
//                           <p className="text-xs text-[rgb(0,0,0)] truncate">
//                             {item.pricingType === 'daily' ? 'Daily' : item.pricingType === 'monthly' ? 'Monthly' : 'Project'} • ₹{(item.baseAmount || Math.floor(item.amount / item.quantity)).toLocaleString('en-IN')}/{item.pricingType === 'daily' ? 'day' : item.pricingType === 'monthly' ? 'mo' : 'proj'}
//                           </p>
//                         </div>
//                         <div className="flex items-center gap-1.5 shrink-0 ml-2">
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
//                             disabled={item.quantity <= 1}
//                             className="h-7 w-7 p-0"
//                           >
//                             -
//                           </Button>
//                           <Input
//                             type="number"
//                             min="1"
//                             value={item.quantity}
//                             onChange={(e) => {
//                               const val = parseInt(e.target.value) || 1;
//                               updateCartQuantity(item.id, val);
//                             }}
//                             className="h-7 w-14 text-center text-sm"
//                           />
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
//                             className="h-7 w-7 p-0"
//                           >
//                             +
//                           </Button>
//                         </div>
//                         <div className="shrink-0 w-24 text-right ml-4">
//                           <span className="text-base font-bold text-slate-900 whitespace-nowrap text-[15px]">
//                             ₹{item.amount.toLocaleString('en-IN')}
//                           </span>
//                         </div>
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => removeFromCart(item.id)}
//                           className="text-red-600 hover:text-red-700 hover:bg-red-50 h-7 w-7 p-0 shrink-0 ml-3"
//                         >
//                           <Trash2 className="w-3.5 h-3.5" />
//                         </Button>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 ))}
//               </div>
//             )}
//           </div>

//           {cartItems.length > 0 && (
//             <div className="border-t bg-slate-50 p-6 space-y-4">
//               <div className="flex items-center justify-between">
//                 <span className="text-sm font-medium text-slate-600 text-[16px]">Total Estimated Cost</span>
//                 <span className="text-2xl font-bold text-slate-900">
//                   ₹{getTotalCartAmount().toLocaleString('en-IN')}
//                 </span>
//               </div>
//               <div className="text-xs text-slate-500 space-y-0.5">
//                 <p className="text-[14px]">• {cartItems.length} item{cartItems.length > 1 ? 's' : ''} in cart</p>
//                 <p className="text-[14px]">• {[...new Set(cartItems.map(item => item.talentId))].length} talent selected</p>
//               </div>
//               <Button
//                 onClick={handleSendBulkOffer}
//                 className="w-full"
//                 size="lg"
//               >
//                 <Send className="w-4 h-4 mr-2" />
//                 Send Bulk Offer ({cartItems.length})
//               </Button>
//             </div>
//           )}
//         </SheetContent>
//       </Sheet>
//   )
// }
