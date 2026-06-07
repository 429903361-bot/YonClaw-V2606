$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$outPath = "C:\Users\42990\Desktop\0529\0529\V0.3-标签版\V0.3-标签版\docs\security-policy-business-flow-large.png"

$width = 1900
$height = 1700
$bmp = New-Object System.Drawing.Bitmap $width, $height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear([System.Drawing.Color]::FromArgb(246, 248, 252))

$fontTitle = New-Object System.Drawing.Font("Microsoft YaHei", 38, [System.Drawing.FontStyle]::Bold)
$fontSub = New-Object System.Drawing.Font("Microsoft YaHei", 15, [System.Drawing.FontStyle]::Regular)
$fontLane = New-Object System.Drawing.Font("Microsoft YaHei", 26, [System.Drawing.FontStyle]::Bold)
$fontNode = New-Object System.Drawing.Font("Microsoft YaHei", 15, [System.Drawing.FontStyle]::Regular)
$fontNodeBold = New-Object System.Drawing.Font("Microsoft YaHei", 16, [System.Drawing.FontStyle]::Bold)
$fontSmall = New-Object System.Drawing.Font("Microsoft YaHei", 13, [System.Drawing.FontStyle]::Regular)

$brushTitle = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(28, 39, 60))
$brushText = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(56, 66, 86))
$brushMuted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(107, 118, 139))
$brushWhite = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$brushBlue = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(232, 241, 255))
$brushGreen = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(232, 249, 238))
$brushOrange = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 244, 228))
$brushRed = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 236, 236))
$brushGray = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(240, 242, 247))
$brushLane1 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(249, 251, 255))
$brushLane2 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 250, 255))
$brushLane3 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(249, 252, 248))

$penBorder = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(196, 205, 224), 1.6)
$penFlow = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(76, 115, 185), 2.4)
$penFlow.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor
$penSoft = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(155, 168, 190), 1.6)
$penSoft.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor
$penWarn = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(210, 116, 78), 2.0)
$penWarn.EndCap = [System.Drawing.Drawing2D.LineCap]::ArrowAnchor
$penDash = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(160, 170, 190), 1.4)
$penDash.DashStyle = [System.Drawing.Drawing2D.DashStyle]::Dash

function Draw-RoundRect {
  param(
    [System.Drawing.Graphics]$Graphics,
    [System.Drawing.Brush]$Brush,
    [System.Drawing.Pen]$Pen,
    [int]$X,
    [int]$Y,
    [int]$W,
    [int]$H,
    [int]$R = 18
  )
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $R * 2
  $path.AddArc($X, $Y, $d, $d, 180, 90)
  $path.AddArc($X + $W - $d, $Y, $d, $d, 270, 90)
  $path.AddArc($X + $W - $d, $Y + $H - $d, $d, $d, 0, 90)
  $path.AddArc($X, $Y + $H - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  $Graphics.FillPath($Brush, $path)
  $Graphics.DrawPath($Pen, $path)
  $path.Dispose()
}

function Draw-Box {
  param(
    [int]$X,
    [int]$Y,
    [int]$W,
    [int]$H,
    [string]$Title,
    [string]$Body,
    [System.Drawing.Brush]$FillBrush
  )
  Draw-RoundRect -Graphics $g -Brush $FillBrush -Pen $penBorder -X $X -Y $Y -W $W -H $H -R 18
  $titleRect = New-Object System.Drawing.RectangleF ($X + 18), ($Y + 14), ($W - 36), 30
  $bodyRect = New-Object System.Drawing.RectangleF ($X + 18), ($Y + 50), ($W - 36), ($H - 62)
  $g.DrawString($Title, $fontNodeBold, $brushTitle, $titleRect)
  $g.DrawString($Body, $fontNode, $brushText, $bodyRect)
}

function Draw-Decision {
  param(
    [int]$CenterX,
    [int]$CenterY,
    [int]$W,
    [int]$H,
    [string]$Text
  )
  $points = [System.Drawing.Point[]]@(
    (New-Object System.Drawing.Point ($CenterX), ($CenterY - [int]($H / 2))),
    (New-Object System.Drawing.Point ($CenterX + [int]($W / 2)), ($CenterY)),
    (New-Object System.Drawing.Point ($CenterX), ($CenterY + [int]($H / 2))),
    (New-Object System.Drawing.Point ($CenterX - [int]($W / 2)), ($CenterY))
  )
  $g.FillPolygon($brushOrange, $points)
  $g.DrawPolygon($penBorder, $points)
  $rect = New-Object System.Drawing.RectangleF ($CenterX - [int]($W / 2) + 16), ($CenterY - 20), ($W - 32), 40
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
  $g.DrawString($Text, $fontNodeBold, $brushTitle, $rect, $sf)
  $sf.Dispose()
}

function Draw-Arrow {
  param(
    [int]$X1,
    [int]$Y1,
    [int]$X2,
    [int]$Y2,
    [string]$Label = "",
    [System.Drawing.Pen]$Pen = $penFlow
  )
  $g.DrawLine($Pen, $X1, $Y1, $X2, $Y2)
  if ($Label) {
    $mx = [int](($X1 + $X2) / 2)
    $my = [int](($Y1 + $Y2) / 2)
    $g.FillRectangle($brushWhite, $mx - 18, $my - 12, 36, 18)
    $g.DrawString($Label, $fontSmall, $brushMuted, ($mx - 10), ($my - 10))
  }
}

function Draw-ElbowArrow {
  param(
    [int]$X1,
    [int]$Y1,
    [int]$MidX,
    [int]$Y2,
    [int]$X2,
    [string]$Label = "",
    [System.Drawing.Pen]$Pen = $penSoft
  )
  $g.DrawLine($Pen, $X1, $Y1, $MidX, $Y1)
  $g.DrawLine($Pen, $MidX, $Y1, $MidX, $Y2)
  $g.DrawLine($Pen, $MidX, $Y2, $X2, $Y2)
  if ($Label) {
    $g.FillRectangle($brushWhite, $MidX - 18, $Y1 + [int](($Y2 - $Y1) / 2) - 12, 36, 18)
    $g.DrawString($Label, $fontSmall, $brushMuted, ($MidX - 10), ($Y1 + [int](($Y2 - $Y1) / 2) - 10))
  }
}

$g.DrawString("安全策略业务流程图", $fontTitle, $brushTitle, 56, 38)
$g.DrawString("按业务角色、策略生命周期与 YonClaw 生效链路梳理，弱化页面操作细节", $fontSub, $brushMuted, 60, 94)

$laneX = 50
$laneY = 145
$laneW = 1800
$laneH = 1490
$laneHeaderW = 190
$rowH = 480

Draw-RoundRect -Graphics $g -Brush $brushWhite -Pen $penBorder -X $laneX -Y $laneY -W $laneW -H $laneH -R 24

$lane1Y = $laneY
$lane2Y = $laneY + $rowH
$lane3Y = $laneY + $rowH * 2

$g.FillRectangle($brushLane1, $laneX + 1, $lane1Y + 1, $laneW - 2, $rowH - 1)
$g.FillRectangle($brushLane2, $laneX + 1, $lane2Y, $laneW - 2, $rowH)
$g.FillRectangle($brushLane3, $laneX + 1, $lane3Y, $laneW - 2, $rowH - 2)

$g.DrawLine($penBorder, $laneX, $lane2Y, $laneX + $laneW, $lane2Y)
$g.DrawLine($penBorder, $laneX, $lane3Y, $laneX + $laneW, $lane3Y)
$g.DrawLine($penBorder, $laneX + $laneHeaderW, $laneY, $laneX + $laneHeaderW, $laneY + $laneH)

$g.DrawString("安全管理员", $fontLane, $brushTitle, 76, 320)
$g.DrawString("安全策略中心", $fontLane, $brushTitle, 68, 800)
$g.DrawString("YonClaw 客户端 / 业务用户", $fontLane, $brushTitle, 58, 1280)

$x1 = 250
$x2 = 600
$x3 = 950
$x4 = 1300
$x5 = 1540
$boxW = 260
$topY = 220
$centerY = 700
$clientY = 1185

Draw-Box $x1 $topY $boxW 120 "提出治理需求" "触发新建、收紧、灰度放开、专项治理等安全诉求。" $brushBlue
Draw-Box $x2 $topY $boxW 140 "确定策略对象与范围" "明确是全员基线还是差异策略，并圈定组织、角色、成员、用户。" $brushBlue
Draw-Box $x3 $topY $boxW 150 "制定安全规则" "按业务风险配置技能安全、命令控制、文件控制、Gateway、审计日志等规则。" $brushBlue
Draw-Box $x4 $topY $boxW 140 "业务确认下发" "确认本次变更摘要、风险提示、生效方式和影响范围。" $brushBlue

Draw-Box $x1 $centerY $boxW 140 "沉淀策略草稿" "配置过程中持续保存名称、范围、规则，形成可继续编辑的草稿。" $brushGray
Draw-Box $x2 $centerY $boxW 140 "独占 / 冲突校验" "差异策略之间最终命中用户不能重叠；冲突则返回调整范围。" $brushGray
Draw-Box $x3 $centerY $boxW 160 "生成版本快照并下发 YonClaw" "固化版本号、名称、范围、规则、风险项和变更摘要，并发往 YonClaw。" $brushGreen
Draw-Box $x4 $centerY $boxW 140 "维护生命周期状态" "版本进入草稿、下发中、已生效、已停用等状态管理。" $brushGray
Draw-Box $x4 ($centerY + 185) $boxW 115 "版本运维动作" "历史版本 / 回退 / 停用 / 编辑后再次下发" $brushOrange

$clientBoxW = 250
Draw-Box $x3 $clientY $clientBoxW 140 "客户端接收并生效" "命中范围内客户端拉取策略包，完成校验与应用；异常时进入离线待同步或应用失败。" $brushGreen
Draw-Box $x4 $clientY $clientBoxW 140 "业务用户实际生效" "用户按最终策略访问 YonClaw，受到基线策略与差异策略共同约束。" $brushBlue
Draw-Box $x5 $clientY $clientBoxW 140 "状态回传策略中心" "回传生效率、失败原因与重新下发判断，支撑版本运维。" $brushGray

Draw-Arrow ($x1 + $boxW) ($topY + 60) $x2 ($topY + 60)
Draw-Arrow ($x2 + $boxW) ($topY + 70) $x3 ($topY + 70)
Draw-Arrow ($x3 + $boxW) ($topY + 70) $x4 ($topY + 70)

Draw-Arrow ($x1 + 130) ($topY + 120) ($x1 + 130) $centerY "" $penSoft
Draw-Arrow ($x2 + 190) ($topY + 140) ($x2 + 190) $centerY "" $penSoft
Draw-Arrow ($x3 + 110) ($topY + 140) ($x3 + 110) $centerY "" $penSoft
Draw-ElbowArrow ($x4 + 190) ($topY + 120) ($x4 + 190) 660 ($x3 + 190) "" $penSoft
Draw-Arrow ($x3 + 190) 660 ($x3 + 190) $centerY "" $penSoft

Draw-Arrow ($x1 + $boxW) ($centerY + 70) $x2 ($centerY + 70)
Draw-Arrow ($x2 + $boxW) ($centerY + 70) $x3 ($centerY + 70)
Draw-Arrow ($x3 + $boxW) ($centerY + 80) $x4 ($centerY + 80)
Draw-Arrow ($x4 + 130) ($centerY + 140) ($x4 + 130) ($centerY + 185) "" $penSoft

Draw-Arrow ($x2 + 70) $centerY ($x2 + 70) ($topY + 140) "冲突返回调整" $penWarn

Draw-Arrow ($x3 + 130) ($centerY + 160) ($x3 + 130) $clientY "" $penSoft
Draw-Arrow ($x3 + $clientBoxW) ($clientY + 70) $x4 ($clientY + 70)
Draw-Arrow ($x4 + $clientBoxW) ($clientY + 70) $x5 ($clientY + 70)
Draw-ElbowArrow ($x5 + 125) $clientY ($x5 + 125) 1040 ($x4 + 130) "回传" $penSoft

$g.DrawString("业务主线：策略定义 → 校验 → 下发 → 生效 → 运维", $fontSmall, $brushMuted, 255, 650)
$g.DrawString("说明：全员基线长期存在；新建默认面向差异策略；版本回退会重新进入 YonClaw 生效链路。", $fontSmall, $brushMuted, 255, 1585)

$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)

$fontTitle.Dispose()
$fontSub.Dispose()
$fontLane.Dispose()
$fontNode.Dispose()
$fontNodeBold.Dispose()
$fontSmall.Dispose()
$brushTitle.Dispose()
$brushText.Dispose()
$brushMuted.Dispose()
$brushWhite.Dispose()
$brushBlue.Dispose()
$brushGreen.Dispose()
$brushOrange.Dispose()
$brushRed.Dispose()
$brushGray.Dispose()
$brushLane1.Dispose()
$brushLane2.Dispose()
$brushLane3.Dispose()
$penBorder.Dispose()
$penFlow.Dispose()
$penSoft.Dispose()
$penWarn.Dispose()
$penDash.Dispose()
$g.Dispose()
$bmp.Dispose()

Write-Output $outPath
