(function(){

window.filters.push({
	name : 'challenge3-solution',
	author : 'workshop',
	draw : function (canvas, context) {
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

		// Solution: Remove green channel
		for (var i = 0; i < data.length; i += 4) {
			data[i+1] = 0; // green channel
		}

		context.putImageData(imageData, 0, 0);
	}
});

}());
