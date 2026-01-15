import { BaseEntity } from "./common.types";
import { Customer } from "./customer.types";
import { User } from "./user.types";

export type ReconciliationType = "monthly" | "quarterly" | "yearly";
export type ReconciliationStatusType = "pending" | "confirmed" | "disputed";

export interface DebtReconciliation extends BaseEntity {
  reconciliationCode: string;
  reconciliationType: ReconciliationType;
  period: string; // YYYYMM, YYYYQX, YYYY
  customerId?: number;
  customer?: Customer;
  supplierId?: number;
  supplier?: any; // Supplier type
  openingBalance: number;
  transactionsAmount: number;
  paymentAmount: number;
  closingBalance: number;
  discrepancyAmount: number;
  discrepancyReason?: string;
  status: ReconciliationStatusType;
  reconciliationDate: string;
  confirmedByName?: string;
  confirmedByEmail?: string;
  confirmedAt?: string;
  attachmentUrl?: string;
  notes?: string;
  approvedBy?: number;
  approver?: User;
  approvedAt?: string;
  createdBy: number;
  creator?: User;
}

// Create Debt Reconciliation DTO
export interface CreateDebtReconciliationDto {
  reconciliationType: ReconciliationType;
  period: string;
  customerId?: number;
  supplierId?: number;
  reconciliationDate: string;
  notes?: string;
}

// Update Debt Reconciliation DTO
export interface UpdateDebtReconciliationDto {
  discrepancyReason?: string;
  notes?: string;
}

// Confirm Reconciliation DTO
export interface ConfirmReconciliationDto {
  confirmedByName: string;
  confirmedByEmail: string;
  notes?: string;
}

// Dispute Reconciliation DTO
export interface DisputeReconciliationDto {
  discrepancyReason: string;
  notes?: string;
}

// Debt Reconciliation Filters
export interface DebtReconciliationFilters {
  reconciliationType?: ReconciliationType | ReconciliationType[];
  customerId?: number;
  supplierId?: number;
  status?: ReconciliationStatusType | ReconciliationStatusType[];
  period?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
}

// Debt Reconciliation Statistics
export interface DebtReconciliationStatistics {
  totalReconciliations: number;
  pendingReconciliations: number;
  confirmedReconciliations: number;
  disputedReconciliations: number;
  totalDiscrepancy: number;
}
