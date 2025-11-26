"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2, CableIcon as CalcIcon } from "lucide-react"
import { ResultsDisplay } from "./results-display"
import { tableData } from "@/lib/table-data"

export interface OrderLine {
  id: number
  diameter: string
  wall: string
  tolerance: string
  length: string
  orderWeight: string
}

export interface CalculationResult {
  line: OrderLine
  weightPerMeterMax: number
  weightPerPancakeMax: number
  weightPerMeterMin: number
  weightPerPancakeMin: number
  pancakeCount: number
  tableMatch: (typeof tableData)[0] | null
  boxCount: number
  lastBoxCount: number
  largeLabelCount: number
  smallLabelCount: number
  plugCount: number
  sleeveCount: number
  cellophaneCount: number
  boxWeightMax: number
  palletCalculation: PalletCalculation[]
}

export interface PalletCalculation {
  palletNumber: number
  isHalf: boolean
  isFull: boolean
  palletSize: string
  boxSize: string
  boxesInLength: number
  boxesInWidth: number
  boxesPerLayer: number
  layerWeight: number
  totalLayers: number
  maxLayers: number
  totalBoxes: number
  totalWeight: number
  totalHeight: number
  maxWeight: number
  maxHeight: number
  lastStackBoxes?: number
}

export interface FormData {
  customer: string
  invoice: string
  orderNumber: string
  spinnerToleranceDiameterPlus: string
  spinnerToleranceDiameterMinus: string
  spinnerToleranceWallPlus: string
  spinnerToleranceWallMinus: string
  pancakeToleranceDiameterPlus: string
  pancakeToleranceDiameterMinus: string
  pancakeToleranceWallPlus: string
  pancakeToleranceWallMinus: string
  standard: string
  hardnessLevel: string
  lines: OrderLine[]
}

export function Calculator() {
  const [formData, setFormData] = useState<FormData>({
    customer: "",
    invoice: "",
    orderNumber: "",
    spinnerToleranceDiameterPlus: "0,02",
    spinnerToleranceDiameterMinus: "0,02",
    spinnerToleranceWallPlus: "0,02",
    spinnerToleranceWallMinus: "0,02",
    pancakeToleranceDiameterPlus: "0,02",
    pancakeToleranceDiameterMinus: "0,02",
    pancakeToleranceWallPlus: "0,02",
    pancakeToleranceWallMinus: "0,02",
    standard: "",
    hardnessLevel: "",
    lines: [
      {
        id: 1,
        diameter: "9,52", // Default test value
        wall: "0,65", // Default test value
        tolerance: "0,05",
        length: "50000", // Default test value
        orderWeight: "1350", // Default test value
      },
    ],
  })

  const [results, setResults] = useState<CalculationResult[]>([])
  const [showResults, setShowResults] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)

  const addLine = () => {
    const newId = Math.max(...formData.lines.map((l) => l.id)) + 1
    setFormData({
      ...formData,
      lines: [...formData.lines, { id: newId, diameter: "", wall: "", tolerance: "", length: "", orderWeight: "" }],
    })
  }

  const removeLine = (id: number) => {
    if (formData.lines.length > 1) {
      setFormData({
        ...formData,
        lines: formData.lines.filter((l) => l.id !== id),
      })
    }
  }

  const updateLine = (id: number, field: keyof OrderLine, value: string) => {
    setFormData({
      ...formData,
      lines: formData.lines.map((l) => (l.id === id ? { ...l, [field]: value } : l)),
    })
  }

  const parseNumber = (str: string): number => {
    if (!str || str.trim() === "") return 0
    const cleaned = str.replace(/\s/g, "").replace(",", ".")
    const num = Number.parseFloat(cleaned)
    return isNaN(num) ? 0 : num
  }

  const findTableMatch = (diameter: string, length: string) => {
    const diameterNum = parseNumber(diameter)
    const lengthNum = parseNumber(length)

    console.log("[v0] Finding table match for diameter:", diameterNum, "length:", lengthNum)

    const match = tableData.find((row) => {
      const rowDiameter = parseNumber(row.diameter)
      const rowMeter = parseNumber(row.meter)
      console.log("[v0] Comparing with row:", rowDiameter, rowMeter)
      return Math.abs(rowDiameter - diameterNum) < 0.1 && Math.abs(rowMeter - lengthNum) < 1
    })

    console.log("[v0] Table match found:", match)
    return match || null
  }

  const calculatePalletArrangement = (
    totalBoxes: number,
    boxSize: string,
    palletSize: string,
    palletSize2: string,
    boxWeightMax: number,
  ): PalletCalculation[] => {
    const pallets: PalletCalculation[] = []
    let remainingBoxes = totalBoxes

    // Parse box dimensions (in mm, format: "530*530*140")
    const boxDims = boxSize.split("*").map((s) => parseNumber(s))
    const boxLength = boxDims[0] || 530
    const boxWidth = boxDims[1] || 530
    const boxHeight = boxDims[2] || 140

    // Parse pallet dimensions (in cm, convert to mm)
    const palletDims = palletSize.split("*").map((s) => parseNumber(s) * 10)
    const palletLength = palletDims[0] || 1100
    const palletWidth = palletDims[1] || 1100

    // Parse half pallet dimensions
    let halfPalletLength = palletLength
    let halfPalletWidth = palletWidth / 2
    if (palletSize2) {
      const halfDims = palletSize2.split("*").map((s) => parseNumber(s) * 10)
      halfPalletLength = halfDims[0] || palletLength
      halfPalletWidth = halfDims[1] || palletWidth / 2
    }

    const MAX_HEIGHT = 2000
    const MAX_WEIGHT = 1200
    const PALLET_HEIGHT = 150

    // Calculate full pallet capacity
    const boxesInLengthFull = Math.min(2, Math.floor(palletLength / boxLength))
    const boxesInWidthFull = Math.min(2, Math.floor(palletWidth / boxWidth))
    const boxesPerLayerFull = boxesInLengthFull * boxesInWidthFull

    const layerWeightFull = boxesPerLayerFull * boxWeightMax
    const maxLayersByWeight = Math.floor(MAX_WEIGHT / layerWeightFull)
    const maxLayersByHeight = Math.floor((MAX_HEIGHT - PALLET_HEIGHT) / boxHeight)
    const maxLayersFull = Math.min(maxLayersByWeight, maxLayersByHeight)
    const boxesPerFullPallet = boxesPerLayerFull * maxLayersFull

    let palletNumber = 1

    // Fill full pallets
    while (remainingBoxes >= boxesPerFullPallet) {
      pallets.push({
        palletNumber,
        isHalf: false,
        isFull: true,
        palletSize: `${palletLength}x${palletWidth}`,
        boxSize,
        boxesInLength: boxesInLengthFull,
        boxesInWidth: boxesInWidthFull,
        boxesPerLayer: boxesPerLayerFull,
        layerWeight: layerWeightFull,
        totalLayers: maxLayersFull,
        maxLayers: maxLayersFull,
        totalBoxes: boxesPerFullPallet,
        totalWeight: boxesPerFullPallet * boxWeightMax,
        totalHeight: maxLayersFull * boxHeight + PALLET_HEIGHT,
        maxWeight: MAX_WEIGHT,
        maxHeight: MAX_HEIGHT,
      })
      remainingBoxes -= boxesPerFullPallet
      palletNumber++
    }

    // Handle remaining boxes
    if (remainingBoxes > 0) {
      // Try half pallet first if available
      if (palletSize2 && remainingBoxes <= boxesPerFullPallet / 2) {
        const boxesInLengthHalf = Math.min(2, Math.floor(halfPalletLength / boxLength))
        const boxesInWidthHalf = Math.min(1, Math.floor(halfPalletWidth / boxWidth))
        const boxesPerLayerHalf = Math.max(1, boxesInLengthHalf * boxesInWidthHalf)

        const layersNeeded = Math.ceil(remainingBoxes / boxesPerLayerHalf)
        const actualLayers = Math.min(layersNeeded, maxLayersFull)

        const lastStackBoxes = remainingBoxes % boxesPerLayerHalf

        pallets.push({
          palletNumber,
          isHalf: true,
          isFull: actualLayers >= maxLayersFull,
          palletSize: `${halfPalletLength}x${halfPalletWidth}`,
          boxSize,
          boxesInLength: boxesInLengthHalf,
          boxesInWidth: boxesInWidthHalf,
          boxesPerLayer: boxesPerLayerHalf,
          layerWeight: boxesPerLayerHalf * boxWeightMax,
          totalLayers: actualLayers,
          maxLayers: maxLayersFull,
          totalBoxes: remainingBoxes,
          totalWeight: remainingBoxes * boxWeightMax,
          totalHeight: actualLayers * boxHeight + PALLET_HEIGHT,
          maxWeight: MAX_WEIGHT,
          maxHeight: MAX_HEIGHT,
          lastStackBoxes: lastStackBoxes > 0 ? lastStackBoxes : undefined,
        })
      } else {
        // Use full pallet for remaining
        const layersNeeded = Math.ceil(remainingBoxes / boxesPerLayerFull)
        const actualLayers = Math.min(layersNeeded, maxLayersFull)
        const lastStackBoxes = remainingBoxes % boxesPerLayerFull

        pallets.push({
          palletNumber,
          isHalf: false,
          isFull: actualLayers >= maxLayersFull && remainingBoxes >= boxesPerFullPallet,
          palletSize: `${palletLength}x${palletWidth}`,
          boxSize,
          boxesInLength: boxesInLengthFull,
          boxesInWidth: boxesInWidthFull,
          boxesPerLayer: boxesPerLayerFull,
          layerWeight: layerWeightFull,
          totalLayers: actualLayers,
          maxLayers: maxLayersFull,
          totalBoxes: remainingBoxes,
          totalWeight: remainingBoxes * boxWeightMax,
          totalHeight: actualLayers * boxHeight + PALLET_HEIGHT,
          maxWeight: MAX_WEIGHT,
          maxHeight: MAX_HEIGHT,
          lastStackBoxes: lastStackBoxes > 0 ? lastStackBoxes : undefined,
        })
      }
    }

    return pallets
  }

  const calculate = () => {
    const calculatedResults: CalculationResult[] = formData.lines.map((line) => {
      const diameter = parseNumber(line.diameter)
      const wall = parseNumber(line.wall)
      const tolerance = parseNumber(line.tolerance)
      const length = parseNumber(line.length)
      const orderWeight = parseNumber(line.orderWeight)

      console.log("[v0] Calculating for:", { diameter, wall, tolerance, length, orderWeight })

      let weightPerMeterMax = 0
      let weightPerPancakeMax = 0
      let weightPerMeterMin = 0
      let weightPerPancakeMin = 0
      let pancakeCount = 0

      if (diameter > 0 && wall > 0) {
        // Formulas
        weightPerMeterMax = (diameter - wall) * wall * 0.028
        weightPerPancakeMax = weightPerMeterMax * length

        const effectiveWall = Math.max(wall - tolerance, 0.01) // prevent negative or zero
        weightPerMeterMin = (diameter - effectiveWall) * effectiveWall * 0.028
        weightPerPancakeMin = weightPerMeterMin * length

        // Order weight in kg, pancake weight in grams
        if (weightPerPancakeMax > 0 && orderWeight > 0) {
          pancakeCount = Math.ceil((orderWeight * 1000) / weightPerPancakeMax)
        }
      }

      console.log("[v0] Calculated weights:", {
        weightPerMeterMax,
        weightPerPancakeMax,
        weightPerMeterMin,
        weightPerPancakeMin,
        pancakeCount,
      })

      // Find matching table data
      const tableMatch = findTableMatch(line.diameter, line.length)

      const boxCountPerBox = tableMatch?.boxCount || 3
      const totalBoxes = pancakeCount > 0 ? Math.ceil(pancakeCount / boxCountPerBox) : 0
      const lastBoxCount = pancakeCount > 0 ? pancakeCount % boxCountPerBox || boxCountPerBox : 0

      // Calculate packaging
      const largeLabelCount = totalBoxes
      const smallLabelCount = pancakeCount
      const plugCount = pancakeCount * 2
      const sleeveCount = totalBoxes * 4
      const cellophaneCount = pancakeCount
      const boxWeightMax = weightPerPancakeMax > 0 ? (weightPerPancakeMax / 1000) * boxCountPerBox : 0 // in kg

      // Calculate pallet arrangement
      const palletCalculation =
        tableMatch && totalBoxes > 0
          ? calculatePalletArrangement(
              totalBoxes,
              tableMatch.boxSize,
              tableMatch.palletSize,
              tableMatch.palletSize2,
              boxWeightMax,
            )
          : []

      return {
        line,
        weightPerMeterMax: Number.parseFloat(weightPerMeterMax.toFixed(3)),
        weightPerPancakeMax: Number.parseFloat(weightPerPancakeMax.toFixed(3)),
        weightPerMeterMin: Number.parseFloat(weightPerMeterMin.toFixed(3)),
        weightPerPancakeMin: Number.parseFloat(weightPerPancakeMin.toFixed(3)),
        pancakeCount,
        tableMatch,
        boxCount: totalBoxes,
        lastBoxCount,
        largeLabelCount,
        smallLabelCount,
        plugCount,
        sleeveCount,
        cellophaneCount,
        boxWeightMax: Number.parseFloat(boxWeightMax.toFixed(3)),
        palletCalculation,
      }
    })

    setResults(calculatedResults)
    setShowResults(true)

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth" })
    }, 100)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-primary mb-2 flex items-center justify-center gap-3">
          <CalcIcon className="w-10 h-10" />
          Калькулятор для панкейков (Медь)
        </h1>
        <p className="text-muted-foreground">Расчёт упаковки и укладки медных панкейков</p>
      </div>

      <Card className="mb-8 border-primary/30">
        <CardHeader className="bg-primary/10">
          <CardTitle className="text-primary">Информация о заказе</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <Label htmlFor="customer" className="text-foreground font-semibold">
                Заказчик
              </Label>
              <Input
                id="customer"
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                placeholder="Введите заказчика"
                className="border-primary/30 focus:border-primary"
              />
            </div>
            <div>
              <Label htmlFor="invoice" className="text-foreground font-semibold">
                Инвойс
              </Label>
              <Input
                id="invoice"
                value={formData.invoice}
                onChange={(e) => setFormData({ ...formData, invoice: e.target.value })}
                placeholder="Номер инвойса"
                className="border-primary/30 focus:border-primary"
              />
            </div>
            <div>
              <Label htmlFor="orderNumber" className="text-foreground font-semibold">
                Номер заказа
              </Label>
              <Input
                id="orderNumber"
                value={formData.orderNumber}
                onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                placeholder="Номер заказа"
                className="border-primary/30 focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card className="border-primary/20">
              <CardHeader className="pb-3 bg-primary/5">
                <CardTitle className="text-lg text-primary">Допуск для Спиннера</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-primary mb-2 block">На диаметр</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В плюс (+)</Label>
                        <Input
                          value={formData.spinnerToleranceDiameterPlus}
                          onChange={(e) => setFormData({ ...formData, spinnerToleranceDiameterPlus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В минус (-)</Label>
                        <Input
                          value={formData.spinnerToleranceDiameterMinus}
                          onChange={(e) => setFormData({ ...formData, spinnerToleranceDiameterMinus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-primary mb-2 block">На стенку</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В плюс (+)</Label>
                        <Input
                          value={formData.spinnerToleranceWallPlus}
                          onChange={(e) => setFormData({ ...formData, spinnerToleranceWallPlus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В минус (-)</Label>
                        <Input
                          value={formData.spinnerToleranceWallMinus}
                          onChange={(e) => setFormData({ ...formData, spinnerToleranceWallMinus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/20">
              <CardHeader className="pb-3 bg-primary/5">
                <CardTitle className="text-lg text-primary">Допуск для Панкейка</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-primary mb-2 block">На диаметр</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В плюс (+)</Label>
                        <Input
                          value={formData.pancakeToleranceDiameterPlus}
                          onChange={(e) => setFormData({ ...formData, pancakeToleranceDiameterPlus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В минус (-)</Label>
                        <Input
                          value={formData.pancakeToleranceDiameterMinus}
                          onChange={(e) => setFormData({ ...formData, pancakeToleranceDiameterMinus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-primary mb-2 block">На стенку</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В плюс (+)</Label>
                        <Input
                          value={formData.pancakeToleranceWallPlus}
                          onChange={(e) => setFormData({ ...formData, pancakeToleranceWallPlus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">В минус (-)</Label>
                        <Input
                          value={formData.pancakeToleranceWallMinus}
                          onChange={(e) => setFormData({ ...formData, pancakeToleranceWallMinus: e.target.value })}
                          placeholder="0,02"
                          className="border-primary/30"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <Label htmlFor="standard" className="text-foreground font-semibold">
                Стандарт
              </Label>
              <Input
                id="standard"
                value={formData.standard}
                onChange={(e) => setFormData({ ...formData, standard: e.target.value })}
                placeholder="По какому стандарту"
                className="border-primary/30 focus:border-primary"
              />
            </div>
            <div>
              <Label htmlFor="hardness" className="text-foreground font-semibold">
                Уровень твёрдости
              </Label>
              <Input
                id="hardness"
                value={formData.hardnessLevel}
                onChange={(e) => setFormData({ ...formData, hardnessLevel: e.target.value })}
                placeholder="Уровень твёрдости"
                className="border-primary/30 focus:border-primary"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-8 border-primary/30">
        <CardHeader className="bg-primary/10">
          <CardTitle className="text-primary flex items-center justify-between">
            <span>Данные заказа</span>
            <Button
              onClick={addLine}
              variant="outline"
              size="sm"
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
            >
              <Plus className="w-4 h-4 mr-2" />
              Добавить строку
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-primary/10">
                  <th className="p-3 text-left text-primary font-bold border border-primary/20">Диаметр</th>
                  <th className="p-3 text-left text-primary font-bold border border-primary/20">Стенка</th>
                  <th className="p-3 text-left text-primary font-bold border border-primary/20">Допуск</th>
                  <th className="p-3 text-left text-primary font-bold border border-primary/20">Длина (мм)</th>
                  <th className="p-3 text-left text-primary font-bold border border-primary/20">Вес заказа (кг)</th>
                  <th className="p-3 text-center text-primary font-bold border border-primary/20">Действие</th>
                </tr>
              </thead>
              <tbody>
                {formData.lines.map((line) => (
                  <tr key={line.id} className="hover:bg-primary/5">
                    <td className="p-2 border border-primary/20">
                      <Input
                        value={line.diameter}
                        onChange={(e) => updateLine(line.id, "diameter", e.target.value)}
                        placeholder="9,52"
                        className="border-primary/30"
                      />
                    </td>
                    <td className="p-2 border border-primary/20">
                      <Input
                        value={line.wall}
                        onChange={(e) => updateLine(line.id, "wall", e.target.value)}
                        placeholder="0,65"
                        className="border-primary/30"
                      />
                    </td>
                    <td className="p-2 border border-primary/20">
                      <Input
                        value={line.tolerance}
                        onChange={(e) => updateLine(line.id, "tolerance", e.target.value)}
                        placeholder="0,05"
                        className="border-primary/30"
                      />
                    </td>
                    <td className="p-2 border border-primary/20">
                      <Input
                        value={line.length}
                        onChange={(e) => updateLine(line.id, "length", e.target.value)}
                        placeholder="50000"
                        className="border-primary/30"
                      />
                    </td>
                    <td className="p-2 border border-primary/20">
                      <Input
                        value={line.orderWeight}
                        onChange={(e) => updateLine(line.id, "orderWeight", e.target.value)}
                        placeholder="1350"
                        className="border-primary/30"
                      />
                    </td>
                    <td className="p-2 border border-primary/20 text-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeLine(line.id)}
                        disabled={formData.lines.length === 1}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-center">
            <Button
              onClick={calculate}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8"
            >
              <CalcIcon className="w-5 h-5 mr-2" />
              Рассчитать
            </Button>
          </div>
        </CardContent>
      </Card>

      {showResults && (
        <div ref={resultsRef}>
          <ResultsDisplay results={results} formData={formData} />
        </div>
      )}
    </div>
  )
}
