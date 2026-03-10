// export const handleAcceptOffer = async () => {
//   try {
//     const formData = new FormData();

//     formData.append("status", "accepted");
//     formData.append("message", acceptMessage || "Accepted the offer");
//     formData.append("availability", acceptAvailability);

//     if (acceptAttachmentLink) {
//       formData.append("link", acceptAttachmentLink);
//     }

//     await updateOfferStatus({ id: interest.id, formData }).unwrap();

//     setShowResponsePanel(false);
//   } catch (err) {
//     console.error("Accept failed", err);
//   }
// };

// const handleCounterOffer = async () => {
//   try {
//     const formData = new FormData();

//     formData.append("status", "counter_offer");
//     formData.append("counter_offer[rate_per]", counterRateType);
//     formData.append("counter_offer[total_amount]", counterAmount);
//     formData.append(
//       "counter_offer[additional_requirements]",
//       JSON.stringify(selectedRequirements),
//     );
//     formData.append("counter_offer[message]", counterMessage || "");
//     if (counterAttachmentLink) {
//       formData.append("counter_offer[link]", counterAttachmentLink);
//     }

//     await updateOfferStatus({ id: interest.id, formData }).unwrap();

//     setShowResponsePanel(false);
//   } catch (err) {
//     console.error("Counter failed", err);
//   }
// };

// const handleRejectOffer = async () => {
//   try {
//     const formData = new FormData();
//     formData.append("status", "rejected");

//     await updateOfferStatus({ id: interest.id, formData }).unwrap();

//     onDismiss?.(interest.id);
//   } catch (err) {
//     console.error("Reject failed", err);
//   }
// };
