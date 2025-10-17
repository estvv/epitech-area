package com.tek.area.ui.home.tabs.create_area

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChevronLeft
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tek.area.R

@Composable
fun CreateAreaBottomBar(
    currentStep: Int,
    isNextEnabled: Boolean,
    onNextClick: () -> Unit,
    onBackClick: () -> Unit,
    onCreateClick: () -> Unit
) {
//    Row(
//        modifier = Modifier
//            .fillMaxWidth()
//            .padding(16.dp),
//        horizontalArrangement = Arrangement.SpaceBetween
//    ) {
//        Button(onClick = onBackClick) {
//            Text("Back")
//        }
//        if (currentStep < 2) {
//            Button(onClick = onNextClick, enabled = isNextEnabled) {
//                Text("Next")
//            }
//        } else {
//            Button(onClick = onCreateClick, enabled = isNextEnabled) {
//                Text("Create AREA")
//            }
//        }
//    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(24.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        TextButton(
            onClick = onBackClick,
            enabled = currentStep > 0
        ) {
            Icon(
                imageVector = Icons.Outlined.ChevronLeft,
                contentDescription = stringResource(R.string.nav_back),
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(stringResource(R.string.nav_back))
        }

        Button(
            onClick = {
                if (currentStep < 2) {
                    onNextClick()
                } else {
                    onCreateClick()
                }
            },
            enabled = isNextEnabled
        ) {
            Text(
                if (currentStep == 2)
                    "Create AREA"
                else
                    stringResource(R.string.nav_next)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Icon(
                imageVector = Icons.Outlined.ChevronRight,
                contentDescription = stringResource(R.string.nav_next),
                modifier = Modifier.size(16.dp)
            )
        }
    }
}