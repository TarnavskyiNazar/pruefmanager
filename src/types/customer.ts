
export type CustomerStatus = "Aktiv" | "Inaktiv";

export interface Customer {
    id: string;
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
    street: string;
    postalCode: string;
    city: string;
    deviceCount: number;
    status: CustomerStatus;
    createdAt: string;
}
