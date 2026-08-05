import React from "react";
import { AssessmentResult } from "../rules/types";

export default function DisclosureRequirements({ result }: { result: AssessmentResult }) {
  if (!result.mandatoryDisclosureRequired) {
    return (
      <p className="text-sm text-inkFaint italic">
        No mandatory ORC 955.11(C) disclosure form is currently triggered by the answers given.
        Standard adoption paperwork applies.
      </p>
    );
  }

  return (
    <div className="text-sm text-ink space-y-3">
      <p className="leading-relaxed">
        Based on the answers given, complete and distribute the ORC 955.11(C)-style disclosure
        form <strong>within 10 days</strong> of the adoption transfer.
      </p>
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-inkFaint mb-1">
          Form must include
        </div>
        <ul className="list-disc list-inside space-y-1">
          <li>Adopter's name and address</li>
          <li>Dog's age, sex, color, breed, and registration number</li>
          <li>Answer: Has the dog ever chased or attempted to attack or bite a person?</li>
          <li>Answer: Has the dog ever bitten a person?</li>
          <li>Answer: Has the dog ever seriously injured or killed a person?</li>
          <li>Answer: Has the dog previously been designated nuisance/dangerous/vicious — designation, date, jurisdiction?</li>
          <li>Adopter's signature acknowledging they are acquiring a dangerous or vicious dog</li>
        </ul>
      </div>
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-inkFaint mb-1">
          Distribute a completed copy to
        </div>
        <ul className="list-disc list-inside space-y-1">
          <li>The adopter</li>
          <li>The board of health for the adopter's district</li>
          <li>The dog warden of the <strong>adopter's</strong> county (not the shelter's county)</li>
        </ul>
      </div>
      {result.adopterDutiesApply && (
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-inkFaint mb-1">
            Also tell the adopter (ORC 955.24)
          </div>
          <ul className="list-disc list-inside space-y-1">
            <li>Confinement specs: locked pen/enclosure with a top, or a ≤6 ft leash/tether off-property plus a secondary control measure</li>
            <li>Minimum $100,000 liability insurance, with proof available on request</li>
            <li>Duty to notify the dog warden immediately if the dog gets loose, bites someone, or attacks another animal off-property</li>
            <li>10-day notice to the county auditor and dog warden if the dog is later sold, transferred, or dies</li>
            <li>Duty to disclose the dog's status to any future trainer or veterinarian</li>
          </ul>
        </div>
      )}
    </div>
  );
}
