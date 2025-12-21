export default function RentalPolicy() {
  return (
    <div className=" rounded-lg border border-gray-200 bg-white p-6">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">
        Studio Rental Policies &amp; Usage Guidelines
      </h1>

      <div className="space-y-4 text-sm text-gray-700">
        <p>
          <span className="font-semibold text-gray-900">Payment:</span>{" "}
          50% advance to book, balance before file delivery; overtime charges apply.
        </p>

        <p>
          <span className="font-semibold text-gray-900">Cancellation:</span>{" "}
          24 hrs notice = 50% fee, same day = 100% charge; advance adjustable to new dates with 48 hrs notice.
        </p>

        <p>
          <span className="font-semibold text-gray-900">Studio Rules:</span>{" "}
          No food/smoking/alcohol; max 3–5 people; don't touch equipment without permission; damage charges apply.
        </p>

        <p>
          <span className="font-semibold text-gray-900">Equipment:</span>{" "}
          Standard gear provided; studio not liable for your device failures.
        </p>

        <p>
          <span className="font-semibold text-gray-900">Engineer:</span>{" "}
          In-house engineer operates session; follow their instructions.
        </p>

        <p>
          <span className="font-semibold text-gray-900">File Delivery:</span>{" "}
          Files released after full payment in WAV format; bring your hard drive; backup kept 7–30 days only.
        </p>

        <p>
          <span className="font-semibold text-gray-900">Privacy:</span>{" "}
          All recordings confidential; no video recording without permission.
        </p>

        <p>
          <span className="font-semibold text-gray-900">Timing:</span>{" "}
          Session starts at booked time, not arrival time; studio not responsible for late artists.
        </p>
      </div>
    </div>
  );
}
