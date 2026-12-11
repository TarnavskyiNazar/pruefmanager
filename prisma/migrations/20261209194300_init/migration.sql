-- CreateEnum
CREATE TYPE "CustomerStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "DeviceStatus" AS ENUM ('OPERATIONAL', 'INSPECTION_DUE', 'DEFECTIVE');

-- CreateEnum
CREATE TYPE "DeviceCategory" AS ENUM ('IT_EQUIPMENT', 'POWER_TOOLS', 'OFFICE_EQUIPMENT', 'PRODUCTION_EQUIPMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "InspectionStatus" AS ENUM ('PASSED', 'PENDING', 'FAILED');

-- CreateEnum
CREATE TYPE "InspectionType" AS ENUM ('INITIAL', 'PERIODIC', 'FOLLOW_UP');

-- CreateTable
CREATE TABLE "customers" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "contactPerson" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "street" TEXT NOT NULL DEFAULT '',
    "postalCode" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT '',
    "status" "CustomerStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "devices" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "inventoryNumber" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL DEFAULT '',
    "manufacturer" TEXT NOT NULL DEFAULT '',
    "model" TEXT NOT NULL DEFAULT '',
    "category" "DeviceCategory" NOT NULL,
    "location" TEXT NOT NULL DEFAULT '',
    "lastInspection" DATE,
    "nextInspection" DATE,
    "status" "DeviceStatus" NOT NULL DEFAULT 'INSPECTION_DUE',
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inspections" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "inspectionNumber" TEXT NOT NULL,
    "type" "InspectionType" NOT NULL,
    "inspectionDate" DATE NOT NULL,
    "nextInspectionDate" DATE,
    "inspector" TEXT NOT NULL DEFAULT '',
    "status" "InspectionStatus" NOT NULL DEFAULT 'PENDING',
    "findings" TEXT NOT NULL DEFAULT '',
    "measures" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "customers_companyName_idx" ON "customers"("companyName");

-- CreateIndex
CREATE INDEX "customers_status_idx" ON "customers"("status");

-- CreateIndex
CREATE UNIQUE INDEX "devices_inventoryNumber_key" ON "devices"("inventoryNumber");

-- CreateIndex
CREATE INDEX "devices_customerId_idx" ON "devices"("customerId");

-- CreateIndex
CREATE INDEX "devices_status_idx" ON "devices"("status");

-- CreateIndex
CREATE INDEX "devices_category_idx" ON "devices"("category");

-- CreateIndex
CREATE INDEX "devices_nextInspection_idx" ON "devices"("nextInspection");

-- CreateIndex
CREATE UNIQUE INDEX "inspections_inspectionNumber_key" ON "inspections"("inspectionNumber");

-- CreateIndex
CREATE INDEX "inspections_deviceId_idx" ON "inspections"("deviceId");

-- CreateIndex
CREATE INDEX "inspections_status_idx" ON "inspections"("status");

-- CreateIndex
CREATE INDEX "inspections_type_idx" ON "inspections"("type");

-- CreateIndex
CREATE INDEX "inspections_inspectionDate_idx" ON "inspections"("inspectionDate");

-- CreateIndex
CREATE INDEX "inspections_nextInspectionDate_idx" ON "inspections"("nextInspectionDate");

-- AddForeignKey
ALTER TABLE "devices" ADD CONSTRAINT "devices_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
