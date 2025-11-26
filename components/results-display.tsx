"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { FileText, Download, Package, Layers, CheckCircle, Box } from "lucide-react"
import type { CalculationResult, FormData, PalletCalculation } from "./calculator"

interface ResultsDisplayProps {
  results: CalculationResult[]
  formData: FormData
}

export function ResultsDisplay({ results, formData }: ResultsDisplayProps) {
  const exportToWord = () => {
    const content = generateExportContent("word")
    const blob = new Blob([content], { type: "application/msword" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `pancake_calculation_${formData.orderNumber || "export"}.doc`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToPdf = () => {
    window.print()
  }

  const generateExportContent = (format: string) => {
    let content = `
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          h1, h2, h3 { color: #ea580c; }
          table { border-collapse: collapse; width: 100%; margin: 10px 0; }
          th, td { border: 1px solid #ea580c; padding: 8px; text-align: left; }
          th { background-color: #fed7aa; }
          .section { margin: 20px 0; padding: 15px; border: 2px solid #ea580c; border-radius: 8px; page-break-inside: avoid; }
          .section-title { background-color: #fed7aa; padding: 10px; margin: -15px -15px 15px -15px; border-radius: 6px 6px 0 0; }
          .info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px; padding: 10px; background-color: #fff7ed; border-radius: 6px; }
          .info-item { padding: 5px; }
          .tolerance-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px; padding: 10px; background-color: #ffedd5; border-radius: 6px; }
          .page-break { page-break-before: always; }
        </style>
      </head>
      <body>
    `

    // Section 1: Для проверки
    content += `
      <div class="section">
        <div class="section-title"><h2>1. Для проверки</h2></div>
        <div class="info-grid">
          <div class="info-item"><strong>Заказчик:</strong> ${formData.customer}</div>
          <div class="info-item"><strong>Инвойс:</strong> ${formData.invoice}</div>
          <div class="info-item"><strong>Номер заказа:</strong> ${formData.orderNumber}</div>
          <div class="info-item"><strong>Стандарт:</strong> ${formData.standard}</div>
        </div>
        <div class="tolerance-grid">
          <div class="info-item"><strong>Допуск Спиннера (диам.):</strong> +${formData.spinnerToleranceDiameterPlus} / -${formData.spinnerToleranceDiameterMinus}</div>
          <div class="info-item"><strong>Допуск Спиннера (стен.):</strong> +${formData.spinnerToleranceWallPlus} / -${formData.spinnerToleranceWallMinus}</div>
          <div class="info-item"><strong>Допуск Панкейка (диам.):</strong> +${formData.pancakeToleranceDiameterPlus} / -${formData.pancakeToleranceDiameterMinus}</div>
          <div class="info-item"><strong>Допуск Панкейка (стен.):</strong> +${formData.pancakeToleranceWallPlus} / -${formData.pancakeToleranceWallMinus}</div>
        </div>
    `
    results.forEach((result, index) => {
      content += `
        <h3>Позиция ${index + 1}: ${result.line.diameter}×${result.line.wall}×${result.line.length}</h3>
        <table>
          <tr><th>Параметр</th><th>Значение</th></tr>
          <tr><td>Диаметр</td><td>${result.line.diameter}</td></tr>
          <tr><td>Стенка</td><td>${result.line.wall}</td></tr>
          <tr><td>Допуск</td><td>${result.line.tolerance}</td></tr>
          <tr><td>Длина</td><td>${result.line.length} мм</td></tr>
          <tr><td>Вес заказа</td><td>${result.line.orderWeight} кг</td></tr>
          <tr><td>Вес 1м (макс)</td><td>${result.weightPerMeterMax} г</td></tr>
          <tr><td>Вес панкейка (макс)</td><td>${result.weightPerPancakeMax} г</td></tr>
          <tr><td>Вес 1м (мин)</td><td>${result.weightPerMeterMin} г</td></tr>
          <tr><td>Вес панкейка (мин)</td><td>${result.weightPerPancakeMin} г</td></tr>
          <tr><td>Кол-во панкейков</td><td>${result.pancakeCount} шт</td></tr>
          <tr><td>Коробки</td><td>${result.boxCount} шт (${result.tableMatch?.boxSize || "N/A"})</td></tr>
          <tr><td>Большие бирки</td><td>${result.largeLabelCount} шт</td></tr>
          <tr><td>Маленькие бирки</td><td>${result.smallLabelCount} шт</td></tr>
          <tr><td>Пробки</td><td>${result.plugCount} шт</td></tr>
          <tr><td>Втулки</td><td>${result.sleeveCount} шт (${result.tableMatch?.sleeveSize || "N/A"})</td></tr>
          <tr><td>Целлофан</td><td>${result.cellophaneCount} шт (${result.tableMatch?.cellophaneSize || "N/A"})</td></tr>
          <tr><td>Вес коробки (макс)</td><td>${result.boxWeightMax} кг</td></tr>
        </table>
      `
    })
    content += `</div>`

    // Section 2: Для Спиннера
    content += `
      <div class="section page-break">
        <div class="section-title"><h2>2. Для участка Спиннера</h2></div>
        <div class="info-grid">
          <div class="info-item"><strong>Заказчик:</strong> ${formData.customer}</div>
          <div class="info-item"><strong>Инвойс:</strong> ${formData.invoice}</div>
          <div class="info-item"><strong>Номер заказа:</strong> ${formData.orderNumber}</div>
        </div>
        <div class="tolerance-section">
          <h4>Допуск для Спиннера:</h4>
          <p>На диаметр: +${formData.spinnerToleranceDiameterPlus} / -${formData.spinnerToleranceDiameterMinus}</p>
          <p>На стенку: +${formData.spinnerToleranceWallPlus} / -${formData.spinnerToleranceWallMinus}</p>
        </div>
        <table>
          <tr>
            <th>Диаметр</th>
            <th>Стенка</th>
            <th>Допуск</th>
            <th>Длина</th>
            <th>Вес заказа</th>
          </tr>
    `
    results.forEach((result) => {
      content += `
          <tr>
            <td>${result.line.diameter}</td>
            <td>${result.line.wall}</td>
            <td>${result.line.tolerance}</td>
            <td>${result.line.length} мм</td>
            <td>${result.line.orderWeight} кг</td>
          </tr>
      `
    })
    content += `</table></div>`

    // Section 3: Для Панкейка
    content += `
      <div class="section page-break">
        <div class="section-title"><h2>3. Для участка Панкейка</h2></div>
        <div class="info-grid">
          <div class="info-item"><strong>Заказчик:</strong> ${formData.customer}</div>
          <div class="info-item"><strong>Инвойс:</strong> ${formData.invoice}</div>
          <div class="info-item"><strong>Номер заказа:</strong> ${formData.orderNumber}</div>
        </div>
        <div class="tolerance-section">
          <h4>Допуск для Панкейка:</h4>
          <p>На диаметр: +${formData.pancakeToleranceDiameterPlus} / -${formData.pancakeToleranceDiameterMinus}</p>
          <p>На стенку: +${formData.pancakeToleranceWallPlus} / -${formData.pancakeToleranceWallMinus}</p>
        </div>
        <table>
          <tr>
            <th>Диаметр</th>
            <th>Стенка</th>
            <th>Допуск</th>
            <th>Длина</th>
            <th>Вес заказа</th>
            <th>Кол-во панкейков</th>
          </tr>
    `
    results.forEach((result) => {
      content += `
          <tr>
            <td>${result.line.diameter}</td>
            <td>${result.line.wall}</td>
            <td>${result.line.tolerance}</td>
            <td>${result.line.length} мм</td>
            <td>${result.line.orderWeight} кг</td>
            <td><strong>${result.pancakeCount} шт</strong></td>
          </tr>
      `
    })
    content += `</table></div>`

    // Section 4: Для Отто Юнкера
    content += `
      <div class="section page-break">
        <div class="section-title"><h2>4. Для участка Отто Юнкера</h2></div>
        <div class="info-grid">
          <div class="info-item"><strong>Заказчик:</strong> ${formData.customer}</div>
          <div class="info-item"><strong>Инвойс:</strong> ${formData.invoice}</div>
          <div class="info-item"><strong>Номер заказа:</strong> ${formData.orderNumber}</div>
          <div class="info-item"><strong>Стандарт:</strong> ${formData.standard}</div>
          <div class="info-item"><strong>Твёрдость:</strong> ${formData.hardnessLevel}</div>
        </div>
        <div class="tolerance-section">
          <h4>Допуски:</h4>
          <p>Спиннер (диам.): +${formData.spinnerToleranceDiameterPlus} / -${formData.spinnerToleranceDiameterMinus}</p>
          <p>Спиннер (стен.): +${formData.spinnerToleranceWallPlus} / -${formData.spinnerToleranceWallMinus}</p>
          <p>Панкейка (диам.): +${formData.pancakeToleranceDiameterPlus} / -${formData.pancakeToleranceDiameterMinus}</p>
          <p>Панкейка (стен.): +${formData.pancakeToleranceWallPlus} / -${formData.pancakeToleranceWallMinus}</p>
          <p>Стандарт: ${formData.standard}</p>
          <p>Уровень твёрдости: ${formData.hardnessLevel}</p>
        </div>
        <table>
          <tr>
            <th>Диаметр</th>
            <th>Стенка</th>
            <th>Допуск</th>
            <th>Длина</th>
            <th>Вес заказа</th>
          </tr>
    `
    results.forEach((result) => {
      content += `
          <tr>
            <td>${result.line.diameter}</td>
            <td>${result.line.wall}</td>
            <td>${result.line.tolerance}</td>
            <td>${result.line.length} мм</td>
            <td>${result.line.orderWeight} кг</td>
          </tr>
      `
    })
    content += `</table></div>`

    // Section 5: Для Упаковки
    content += `
      <div class="section page-break">
        <div class="section-title"><h2>5. Для участка Упаковки</h2></div>
        <div class="info-grid">
          <div class="info-item"><strong>Заказчик:</strong> ${formData.customer}</div>
          <div class="info-item"><strong>Инвойс:</strong> ${formData.invoice}</div>
          <div class="info-item"><strong>Номер заказа:</strong> ${formData.orderNumber}</div>
          <div class="info-item"><strong>Стандарт:</strong> ${formData.standard}</div>
        </div>
    `
    results.forEach((result, index) => {
      content += `
        <h3>Позиция ${index + 1}: ${result.line.diameter}×${result.line.wall}×${result.line.length}</h3>
        
        <h4>Исходные данные:</h4>
        <table>
          <tr><th>Параметр</th><th>Значение</th></tr>
          <tr><td>Норма в коробке</td><td>${result.tableMatch?.boxCount || "N/A"} шт</td></tr>
          <tr><td>Размер коробки</td><td>${result.tableMatch?.boxSize || "N/A"}</td></tr>
          <tr><td>Размер втулки</td><td>${result.tableMatch?.sleeveSize || "N/A"}</td></tr>
          <tr><td>Размер целлофана</td><td>${result.tableMatch?.cellophaneSize || "N/A"}</td></tr>
          <tr><td>Размер паллета</td><td>${result.tableMatch?.palletSize || "N/A"} см</td></tr>
        </table>

        <h4>Расчёт комплектующих:</h4>
        <table>
          <tr><th>Параметр</th><th>Значение</th></tr>
          <tr><td>Кол-во панкейков</td><td>${result.pancakeCount} шт</td></tr>
          <tr><td>Кол-во коробок</td><td>${result.boxCount} шт</td></tr>
          <tr><td>Втулки</td><td>${result.sleeveCount} шт</td></tr>
          <tr><td>Пробки</td><td>${result.plugCount} шт</td></tr>
          <tr><td>Целлофан</td><td>${result.cellophaneCount} шт</td></tr>
          <tr><td>Маленькие бирки</td><td>${result.smallLabelCount} шт</td></tr>
          <tr><td>Большие бирки</td><td>${result.largeLabelCount} шт</td></tr>
        </table>

        <h4>Весовые характеристики:</h4>
        <table>
          <tr><th>Параметр</th><th>Значение</th></tr>
          <tr><td>Вес 1м (макс)</td><td>${result.weightPerMeterMax} г</td></tr>
          <tr><td>Вес панкейка (макс)</td><td>${result.weightPerPancakeMax} г</td></tr>
          <tr><td>Вес 1м (мин)</td><td>${result.weightPerMeterMin} г</td></tr>
          <tr><td>Вес панкейка (мин)</td><td>${result.weightPerPancakeMin} г</td></tr>
          <tr><td>Вес коробки (макс)</td><td>${result.boxWeightMax} кг</td></tr>
        </table>

        <h4>Расчёт паллет:</h4>
      `
      result.palletCalculation.forEach((pallet, pIndex) => {
        content += `
        <table>
          <tr><th colspan="2">Паллета ${pallet.palletNumber} (${pallet.isHalf ? "Половинная" : "Полная"})</th></tr>
          <tr><td>Размер паддона</td><td>${pallet.palletSize} мм</td></tr>
          <tr><td>Размер коробки</td><td>${pallet.boxSize}</td></tr>
          <tr><td>Укладка: в длину × в ширину</td><td>${pallet.boxesInLength} × ${pallet.boxesInWidth}</td></tr>
          <tr><td>Коробок в 1 слое</td><td>${pallet.boxesPerLayer} шт (${pallet.layerWeight.toFixed(2)} кг)</td></tr>
          <tr><td>Всего слоёв</td><td>${pallet.totalLayers} (макс: ${pallet.maxLayers})</td></tr>
          <tr><td>Всего коробок</td><td>${pallet.totalBoxes} шт</td></tr>
          <tr><td>Вес паллеты</td><td>${pallet.totalWeight.toFixed(2)} кг (макс: ${pallet.maxWeight} кг)</td></tr>
          <tr><td>Высота</td><td>${pallet.totalHeight} мм (макс: ${pallet.maxHeight} мм)</td></tr>
        </table>
        `
      })
      content += `
        <p><strong>Итого:</strong> Полных паллет: ${result.palletCalculation.filter((p) => !p.isHalf).length}, Половинных: ${result.palletCalculation.filter((p) => p.isHalf).length}</p>
      `
    })
    content += `</div>`

    content += "</body></html>"
    return content
  }

  const fullPallets = results.flatMap((r) => r.palletCalculation.filter((p) => !p.isHalf))
  const halfPallets = results.flatMap((r) => r.palletCalculation.filter((p) => p.isHalf))

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex justify-end gap-4 print:hidden">
        <Button
          onClick={exportToWord}
          variant="outline"
          className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
        >
          <FileText className="w-4 h-4 mr-2" />
          Экспорт в Word
        </Button>
        <Button
          onClick={exportToPdf}
          variant="outline"
          className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
        >
          <Download className="w-4 h-4 mr-2" />
          Экспорт в PDF
        </Button>
      </div>

      <Tabs defaultValue="verification" className="w-full">
        <TabsList className="grid w-full grid-cols-5 print:hidden">
          <TabsTrigger value="verification">Для проверки</TabsTrigger>
          <TabsTrigger value="spinner">Для Спиннера</TabsTrigger>
          <TabsTrigger value="pancake">Для Панкейка</TabsTrigger>
          <TabsTrigger value="ottojunker">Для Отто Юнкера</TabsTrigger>
          <TabsTrigger value="packaging">Для Упаковки</TabsTrigger>
        </TabsList>

        <TabsContent value="verification" className="mt-6">
          <VerificationView results={results} formData={formData} />
        </TabsContent>

        <TabsContent value="spinner" className="mt-6">
          <SpinnerView results={results} formData={formData} />
        </TabsContent>

        <TabsContent value="pancake" className="mt-6">
          <PancakeView results={results} formData={formData} />
        </TabsContent>

        <TabsContent value="ottojunker" className="mt-6">
          <OttoJunkerView results={results} formData={formData} />
        </TabsContent>

        <TabsContent value="packaging" className="mt-6">
          <PackagingView results={results} formData={formData} fullPallets={fullPallets} halfPallets={halfPallets} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function VerificationView({ results, formData }: { results: CalculationResult[]; formData: FormData }) {
  return (
    <Card className="border-primary/30">
      <CardHeader className="bg-primary/10">
        <CardTitle className="text-primary flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          Для проверки
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-primary/5 rounded-lg">
          <div>
            <span className="font-bold text-primary">Заказчик:</span> {formData.customer}
          </div>
          <div>
            <span className="font-bold text-primary">Инвойс:</span> {formData.invoice}
          </div>
          <div>
            <span className="font-bold text-primary">Номер заказа:</span> {formData.orderNumber}
          </div>
          <div>
            <span className="font-bold text-primary">Стандарт:</span> {formData.standard}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-primary/5 rounded-lg">
          <div>
            <span className="font-bold text-primary">Допуск Спиннера (диам.):</span>
            <br />+{formData.spinnerToleranceDiameterPlus} / -{formData.spinnerToleranceDiameterMinus}
          </div>
          <div>
            <span className="font-bold text-primary">Допуск Спиннера (стен.):</span>
            <br />+{formData.spinnerToleranceWallPlus} / -{formData.spinnerToleranceWallMinus}
          </div>
          <div>
            <span className="font-bold text-primary">Допуск Панкейка (диам.):</span>
            <br />+{formData.pancakeToleranceDiameterPlus} / -{formData.pancakeToleranceDiameterMinus}
          </div>
          <div>
            <span className="font-bold text-primary">Допуск Панкейка (стен.):</span>
            <br />+{formData.pancakeToleranceWallPlus} / -{formData.pancakeToleranceWallMinus}
          </div>
        </div>

        {results.map((result, index) => (
          <Card key={index} className="mb-4 border-primary/20">
            <CardHeader className="pb-3 bg-primary/5">
              <CardTitle className="text-lg text-primary">
                Позиция {index + 1}: {result.line.diameter}×{result.line.wall}×{result.line.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <ResultItem label="Диаметр" value={result.line.diameter} />
                <ResultItem label="Стенка" value={result.line.wall} />
                <ResultItem label="Допуск" value={result.line.tolerance} />
                <ResultItem label="Длина" value={`${result.line.length} мм`} />
                <ResultItem label="Вес заказа" value={`${result.line.orderWeight} кг`} />
                <ResultItem label="Вес 1м (макс)" value={`${result.weightPerMeterMax} г`} highlight />
                <ResultItem label="Вес панкейка (макс)" value={`${result.weightPerPancakeMax} г`} highlight />
                <ResultItem label="Вес 1м (мин)" value={`${result.weightPerMeterMin} г`} />
                <ResultItem label="Вес панкейка (мин)" value={`${result.weightPerPancakeMin} г`} />
                <ResultItem label="Кол-во панкейков" value={`${result.pancakeCount} шт`} highlight />
                <ResultItem label="Коробки" value={`${result.boxCount} шт (${result.tableMatch?.boxSize || "N/A"})`} />
                <ResultItem label="Большие бирки" value={`${result.largeLabelCount} шт`} />
                <ResultItem label="Маленькие бирки" value={`${result.smallLabelCount} шт`} />
                <ResultItem label="Пробки" value={`${result.plugCount} шт`} />
                <ResultItem
                  label="Втулки"
                  value={`${result.sleeveCount} шт (${result.tableMatch?.sleeveSize || "N/A"})`}
                />
                <ResultItem
                  label="Целлофан"
                  value={`${result.cellophaneCount} шт (${result.tableMatch?.cellophaneSize || "N/A"})`}
                />
                <ResultItem label="Вес коробки (макс)" value={`${result.boxWeightMax} кг`} highlight />
              </div>

              {result.palletCalculation.length > 0 && (
                <div className="mt-4 pt-4 border-t border-primary/20">
                  <h4 className="font-bold text-primary mb-2">Паллеты:</h4>
                  <div className="text-sm">
                    <span className="font-semibold">Полные паллеты:</span>{" "}
                    {result.palletCalculation.filter((p) => !p.isHalf).length} шт
                    {result.palletCalculation.some((p) => p.isHalf) && (
                      <span className="ml-4">
                        <span className="font-semibold">Половинные:</span>{" "}
                        {result.palletCalculation.filter((p) => p.isHalf).length} шт
                      </span>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  )
}

function SpinnerView({ results, formData }: { results: CalculationResult[]; formData: FormData }) {
  return (
    <Card className="border-primary/30">
      <CardHeader className="bg-primary/10">
        <CardTitle className="text-primary">Для участка Спиннера</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-primary/5 rounded-lg">
          <div>
            <span className="font-bold text-primary">Заказчик:</span> {formData.customer}
          </div>
          <div>
            <span className="font-bold text-primary">Инвойс:</span> {formData.invoice}
          </div>
          <div>
            <span className="font-bold text-primary">Номер заказа:</span> {formData.orderNumber}
          </div>
        </div>

        <div className="mb-6 p-4 bg-primary/5 rounded-lg">
          <h4 className="font-bold text-primary mb-2">Допуск для Спиннера:</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              На диаметр:{" "}
              <span className="font-semibold">
                +{formData.spinnerToleranceDiameterPlus} / -{formData.spinnerToleranceDiameterMinus}
              </span>
            </div>
            <div>
              На стенку:{" "}
              <span className="font-semibold">
                +{formData.spinnerToleranceWallPlus} / -{formData.spinnerToleranceWallMinus}
              </span>
            </div>
          </div>
        </div>

        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary/10">
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Диаметр</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Стенка</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Допуск</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Длина</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Вес заказа</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result, index) => (
              <tr key={index} className="hover:bg-primary/5">
                <td className="p-3 border border-primary/20 font-semibold">{result.line.diameter}</td>
                <td className="p-3 border border-primary/20">{result.line.wall}</td>
                <td className="p-3 border border-primary/20">{result.line.tolerance}</td>
                <td className="p-3 border border-primary/20">{result.line.length} мм</td>
                <td className="p-3 border border-primary/20">{result.line.orderWeight} кг</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

function PancakeView({ results, formData }: { results: CalculationResult[]; formData: FormData }) {
  return (
    <Card className="border-primary/30">
      <CardHeader className="bg-primary/10">
        <CardTitle className="text-primary">Для участка Панкейка</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-primary/5 rounded-lg">
          <div>
            <span className="font-bold text-primary">Заказчик:</span> {formData.customer}
          </div>
          <div>
            <span className="font-bold text-primary">Инвойс:</span> {formData.invoice}
          </div>
          <div>
            <span className="font-bold text-primary">Номер заказа:</span> {formData.orderNumber}
          </div>
        </div>

        <div className="mb-6 p-4 bg-primary/5 rounded-lg">
          <h4 className="font-bold text-primary mb-2">Допуск для Панкейка:</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              На диаметр:{" "}
              <span className="font-semibold">
                +{formData.pancakeToleranceDiameterPlus} / -{formData.pancakeToleranceDiameterMinus}
              </span>
            </div>
            <div>
              На стенку:{" "}
              <span className="font-semibold">
                +{formData.pancakeToleranceWallPlus} / -{formData.pancakeToleranceWallMinus}
              </span>
            </div>
          </div>
        </div>

        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary/10">
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Диаметр</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Стенка</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Допуск</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Длина</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Вес заказа</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Кол-во панкейков</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result, index) => (
              <tr key={index} className="hover:bg-primary/5">
                <td className="p-3 border border-primary/20 font-semibold">{result.line.diameter}</td>
                <td className="p-3 border border-primary/20">{result.line.wall}</td>
                <td className="p-3 border border-primary/20">{result.line.tolerance}</td>
                <td className="p-3 border border-primary/20">{result.line.length} мм</td>
                <td className="p-3 border border-primary/20">{result.line.orderWeight} кг</td>
                <td className="p-3 border border-primary/20 font-bold text-primary">{result.pancakeCount} шт</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

function OttoJunkerView({ results, formData }: { results: CalculationResult[]; formData: FormData }) {
  return (
    <Card className="border-primary/30">
      <CardHeader className="bg-primary/10">
        <CardTitle className="text-primary">Для участка Отто Юнкера</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-primary/5 rounded-lg">
          <div>
            <span className="font-bold text-primary">Заказчик:</span> {formData.customer}
          </div>
          <div>
            <span className="font-bold text-primary">Инвойс:</span> {formData.invoice}
          </div>
          <div>
            <span className="font-bold text-primary">Номер заказа:</span> {formData.orderNumber}
          </div>
          <div>
            <span className="font-bold text-primary">Стандарт:</span> {formData.standard}
          </div>
          <div>
            <span className="font-bold text-primary">Твёрдость:</span> {formData.hardnessLevel}
          </div>
        </div>

        <div className="mb-6 p-4 bg-primary/5 rounded-lg">
          <h4 className="font-bold text-primary mb-2">Допуски:</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              Спиннер (диам.):{" "}
              <span className="font-semibold">
                +{formData.spinnerToleranceDiameterPlus} / -{formData.spinnerToleranceDiameterMinus}
              </span>
            </div>
            <div>
              Спиннер (стен.):{" "}
              <span className="font-semibold">
                +{formData.spinnerToleranceWallPlus} / -{formData.spinnerToleranceWallMinus}
              </span>
            </div>
            <div>
              Панкейка (диам.):{" "}
              <span className="font-semibold">
                +{formData.pancakeToleranceDiameterPlus} / -{formData.pancakeToleranceDiameterMinus}
              </span>
            </div>
            <div>
              Панкейка (стен.):{" "}
              <span className="font-semibold">
                +{formData.pancakeToleranceWallPlus} / -{formData.pancakeToleranceWallMinus}
              </span>
            </div>
            <div>
              Стандарт: <span className="font-semibold">{formData.standard}</span>
            </div>
            <div>
              Уровень твёрдости: <span className="font-semibold">{formData.hardnessLevel}</span>
            </div>
          </div>
        </div>

        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary/10">
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Диаметр</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Стенка</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Допуск</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Длина</th>
              <th className="p-3 text-left text-primary font-bold border border-primary/20">Вес заказа</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result, index) => (
              <tr key={index} className="hover:bg-primary/5">
                <td className="p-3 border border-primary/20 font-semibold">{result.line.diameter}</td>
                <td className="p-3 border border-primary/20">{result.line.wall}</td>
                <td className="p-3 border border-primary/20">{result.line.tolerance}</td>
                <td className="p-3 border border-primary/20">{result.line.length} мм</td>
                <td className="p-3 border border-primary/20">{result.line.orderWeight} кг</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

function PackagingView({
  results,
  formData,
  fullPallets,
  halfPallets,
}: {
  results: CalculationResult[]
  formData: FormData
  fullPallets: PalletCalculation[]
  halfPallets: PalletCalculation[]
}) {
  return (
    <Card className="border-primary/30">
      <CardHeader className="bg-primary/10">
        <CardTitle className="text-primary flex items-center gap-2">
          <Package className="w-5 h-5" />
          Для участка Упаковка
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-primary/5 rounded-lg">
          <div>
            <span className="font-bold text-primary">Заказчик:</span> {formData.customer}
          </div>
          <div>
            <span className="font-bold text-primary">Инвойс:</span> {formData.invoice}
          </div>
          <div>
            <span className="font-bold text-primary">Номер заказа:</span> {formData.orderNumber}
          </div>
          <div>
            <span className="font-bold text-primary">Стандарт:</span> {formData.standard}
          </div>
        </div>

        {results.map((result, index) => (
          <Card key={index} className="mb-6 border-primary/20">
            <CardHeader className="pb-3 bg-primary/5">
              <CardTitle className="text-lg text-primary">
                Расчёт для панкейков {result.line.diameter}×{result.line.wall}×{result.line.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {/* Initial Data Section */}
              <div className="mb-6">
                <h4 className="font-bold text-primary mb-3 text-lg">1. Исходные данные</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <span className="font-semibold">Норма в коробке:</span> {result.tableMatch?.boxCount || "N/A"} шт
                  </div>
                  <div>
                    <span className="font-semibold">Размер коробки:</span> {result.tableMatch?.boxSize || "N/A"}
                  </div>
                  <div>
                    <span className="font-semibold">Размер втулки:</span> {result.tableMatch?.sleeveSize || "N/A"}
                  </div>
                  <div>
                    <span className="font-semibold">Размер целлофана:</span>{" "}
                    {result.tableMatch?.cellophaneSize || "N/A"}
                  </div>
                  <div>
                    <span className="font-semibold">Размер паллета:</span> {result.tableMatch?.palletSize || "N/A"} см
                  </div>
                  {result.tableMatch?.palletSize2 && (
                    <div>
                      <span className="font-semibold">Половина паллета:</span> {result.tableMatch.palletSize2} см
                    </div>
                  )}
                </div>
                <div className="mt-3 p-3 bg-primary/10 rounded-lg">
                  <span className="font-semibold text-primary">Расчёт коробок:</span> {result.pancakeCount} панкейков ÷{" "}
                  {result.tableMatch?.boxCount || 1} = <span className="font-bold">{result.boxCount} коробок</span>
                  {result.lastBoxCount !== (result.tableMatch?.boxCount || 0) && (
                    <span className="ml-2 text-sm">(последняя коробка: {result.lastBoxCount} шт)</span>
                  )}
                </div>
              </div>

              {/* Components Section */}
              <div className="mb-6">
                <h4 className="font-bold text-primary mb-3 text-lg">2. Расчёт комплектующих</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <ResultItem label="Втулки" value={`${result.sleeveCount} шт`} />
                  <ResultItem label="Пробки" value={`${result.plugCount} шт`} />
                  <ResultItem label="Целлофан" value={`${result.cellophaneCount} шт`} />
                  <ResultItem label="Маленькие бирки" value={`${result.smallLabelCount} шт`} />
                  <ResultItem label="Большие бирки" value={`${result.largeLabelCount} шт`} />
                </div>
              </div>

              {/* Weights Section */}
              <div className="mb-6">
                <h4 className="font-bold text-primary mb-3 text-lg">3. Весовые характеристики</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <ResultItem label="Вес 1м (макс)" value={`${result.weightPerMeterMax} г`} highlight />
                  <ResultItem label="Вес панкейка (макс)" value={`${result.weightPerPancakeMax} г`} highlight />
                  <ResultItem label="Вес 1м (мин)" value={`${result.weightPerMeterMin} г`} />
                  <ResultItem label="Вес панкейка (мин)" value={`${result.weightPerPancakeMin} г`} />
                  <ResultItem label="Вес коробки (макс)" value={`${result.boxWeightMax} кг`} highlight />
                </div>
              </div>

              {/* Pallet Section */}
              <div>
                <h4 className="font-bold text-primary mb-3 text-lg flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  4. Расчёт и укладка паллет
                </h4>
                {result.palletCalculation.map((pallet, pIndex) => (
                  <Card key={pIndex} className="mb-4 border-primary/20">
                    <CardHeader className="pb-2 bg-primary/5">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Box className="w-4 h-4 text-primary" />
                        <span className="text-primary">
                          Паллета {pallet.palletNumber} ({pallet.isHalf ? "Половинная" : "Полная"}) -{" "}
                          {pallet.isFull ? "Полная" : "Неполная"}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div>
                          <span className="font-semibold">Использован паддон:</span> {pallet.palletSize} мм
                        </div>
                        <div>
                          <span className="font-semibold">Размер коробки:</span> {pallet.boxSize}
                        </div>
                        <div>
                          <span className="font-semibold">Укладка (вид сверху):</span>
                          <div className="mt-1">В длину: {pallet.boxesInLength} шт</div>
                          <div>В ширину: {pallet.boxesInWidth} шт</div>
                        </div>
                        <div>
                          <span className="font-semibold">Коробок в 1 слое:</span> {pallet.boxesPerLayer} шт (
                          {pallet.layerWeight.toFixed(2)} кг)
                        </div>
                        <div>
                          <span className="font-semibold">Всего слоёв:</span> {pallet.totalLayers} (макс:{" "}
                          {pallet.maxLayers})
                        </div>
                        <div>
                          <span className="font-semibold">Всего коробок:</span> {pallet.totalBoxes} шт
                        </div>
                        <div>
                          <span className="font-semibold">Вес паллеты:</span> {pallet.totalWeight.toFixed(2)} кг
                          <span className="text-xs text-muted-foreground"> (макс: {pallet.maxWeight} кг)</span>
                        </div>
                        <div>
                          <span className="font-semibold">Высота:</span> {pallet.totalHeight} мм
                          <span className="text-xs text-muted-foreground"> (макс: {pallet.maxHeight} мм)</span>
                        </div>
                      </div>
                      {pallet.lastStackBoxes && (
                        <div className="mt-2 p-2 bg-amber-100 dark:bg-amber-900/30 rounded text-sm">
                          <span className="font-semibold text-amber-700 dark:text-amber-400">
                            Последняя стопа неполная: {pallet.lastStackBoxes} коробок
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}

                <div className="mt-4 p-4 bg-primary/10 rounded-lg">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-semibold">
                    <div>Всего полных паллет: {result.palletCalculation.filter((p) => !p.isHalf).length}</div>
                    <div>Всего половинных паллет: {result.palletCalculation.filter((p) => p.isHalf).length}</div>
                    <div>Количество плёнки: {result.tableMatch?.stretchFilm || "N/A"}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  )
}

function ResultItem({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`p-3 rounded-lg ${highlight ? "bg-primary/10 border border-primary/30" : "bg-muted/50"}`}>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className={`font-semibold ${highlight ? "text-primary" : ""}`}>{value}</div>
    </div>
  )
}
